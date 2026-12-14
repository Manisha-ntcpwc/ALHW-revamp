// Brings an existing database up to the current models before sync() runs.
// sync() creates missing tables but never changes existing ones, so this adds
// new columns, drops removed ones and replaces the old two-role rule. Every step checks first and
// is safe to run on every start.
const { ROLES } = require('../constants/roles')

const LEGACY_ROLE = 'Site Officer'

// Tables renamed to the Sagarmanthan naming (tbl_ for transaction tables,
// singular). An old table is renamed when the new one does not exist yet, and
// its indexes named <old table>_... become <new table>_...
const RENAMED_TABLES = [
  ['users', 'tbl_user'],
  ['user_sessions', 'tbl_user_session'],
  ['password_reset_tokens', 'tbl_password_reset_token'],
  ['projects', 'tbl_project'],
  ['project_drop_requests', 'tbl_project_drop_request'],
  ['project_cost_revisions', 'tbl_project_cost_revision'],
  ['project_substages', 'tbl_project_substage'],
  ['project_activities', 'tbl_project_activity'],
  ['project_expenditures', 'tbl_project_expenditure'],
  ['project_outcomes', 'tbl_project_outcome'],
  ['project_files', 'tbl_project_file'],
]

const quoteMssql = (name) => `[${name.replace(/]/g, ']]')}]`
const quotePg = (name) => `"${name.replace(/"/g, '""')}"`

async function renameTables(sequelize, qi) {
  const mssql = sequelize.getDialect() === 'mssql'
  for (const [from, to] of RENAMED_TABLES) {
    if (!(await tableExists(qi, from)) || (await tableExists(qi, to))) continue
    await qi.renameTable(from, to)
    console.log(`[db] renamed table ${from} to ${to}`)

    for (const { name } of await qi.showIndex(to)) {
      if (!name?.startsWith(`${from}_`)) continue
      const renamed = `${to}_${name.slice(from.length + 1)}`
      if (mssql) {
        await sequelize.query(`EXEC sp_rename :old, :renamed, N'INDEX'`, {
          replacements: { old: `${quoteMssql(to)}.${quoteMssql(name)}`, renamed },
        })
      } else {
        await sequelize.query(`ALTER INDEX ${quotePg(name)} RENAME TO ${quotePg(renamed)}`)
      }
      console.log(`[db] renamed index ${name} to ${renamed}`)
    }
  }
}

async function tableExists(qi, table) {
  try {
    await qi.describeTable(table)
    return true
  } catch {
    return false
  }
}

// The user table's role column used to be an ENUM('Nodal Officer', 'Site Officer'):
// a CHECK constraint on SQL Server, an enum type on Postgres. Both would
// reject the new roles.
async function dropRoleEnum(sequelize) {
  if (sequelize.getDialect() === 'mssql') {
    const [constraints] = await sequelize.query(`
      SELECT cc.name FROM sys.check_constraints cc
      JOIN sys.columns c ON c.object_id = cc.parent_object_id AND c.column_id = cc.parent_column_id
      WHERE cc.parent_object_id = OBJECT_ID('tbl_user') AND c.name = 'role'`)
    for (const { name } of constraints) {
      await sequelize.query(`ALTER TABLE [tbl_user] DROP CONSTRAINT [${name.replace(/]/g, ']]')}]`)
      console.log(`[db] dropped old role constraint ${name}`)
    }
  } else {
    const [[column]] = await sequelize.query(
      `SELECT data_type FROM information_schema.columns WHERE table_name = 'tbl_user' AND column_name = 'role'`
    )
    if (column?.data_type === 'USER-DEFINED') {
      await sequelize.query(`ALTER TABLE "tbl_user" ALTER COLUMN "role" DROP DEFAULT`)
      await sequelize.query(`ALTER TABLE "tbl_user" ALTER COLUMN "role" TYPE VARCHAR(30) USING "role"::text`)
      await sequelize.query(`ALTER TABLE "tbl_user" ALTER COLUMN "role" SET DEFAULT '${ROLES.NODAL_OFFICER}'`)
      await sequelize.query(`DROP TYPE IF EXISTS "enum_users_role"`)
      console.log('[db] converted tbl_user.role from enum to text')
    }
  }
}

// Sub-stage dates are no longer revised: drop the revision history table
// (old and new name) and the revised date columns of tbl_project_substage
const REMOVED_TABLES = ['tbl_project_substage_revision', 'project_substage_revisions']
const REMOVED_COLUMNS = [['tbl_project_substage', ['revised_start', 'revised_end']]]

async function dropRemovedSchema(qi) {
  for (const table of REMOVED_TABLES) {
    if (!(await tableExists(qi, table))) continue
    await qi.dropTable(table)
    console.log(`[db] dropped table ${table}`)
  }
  for (const [table, columns] of REMOVED_COLUMNS) {
    if (!(await tableExists(qi, table))) continue
    const existing = await qi.describeTable(table)
    for (const column of columns) {
      if (!existing[column]) continue
      await qi.removeColumn(table, column)
      console.log(`[db] dropped column ${table}.${column}`)
    }
  }
}

// Adds any model attribute that the existing table lacks
async function addMissingColumns(qi, model) {
  const table = model.getTableName()
  if (!(await tableExists(qi, table))) return
  const existing = await qi.describeTable(table)

  for (const attribute of Object.values(model.getAttributes())) {
    const column = attribute.field || attribute.fieldName
    if (existing[column]) continue
    const { type, allowNull, defaultValue } = attribute
    await qi.addColumn(table, column, { type, allowNull: allowNull !== false, defaultValue })
    console.log(`[db] added column ${table}.${column}`)
  }
}

async function upgradeDatabase(sequelize, models) {
  const qi = sequelize.getQueryInterface()
  await renameTables(sequelize, qi)
  await dropRemovedSchema(qi)

  if (await tableExists(qi, 'tbl_user')) {
    await dropRoleEnum(sequelize)
    const [, meta] = await sequelize.query(`UPDATE tbl_user SET role = :role WHERE role = :legacy`, {
      replacements: { role: ROLES.NODAL_OFFICER, legacy: LEGACY_ROLE },
    })
    const changed = typeof meta === 'number' ? meta : meta?.rowCount
    if (changed) console.log(`[db] moved ${changed} '${LEGACY_ROLE}' user(s) to '${ROLES.NODAL_OFFICER}'`)
  }

  for (const model of Object.values(models)) {
    if (typeof model?.getTableName === 'function') await addMissingColumns(qi, model)
  }
}

module.exports = { upgradeDatabase }
