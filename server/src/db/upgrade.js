// Brings an existing database up to the current models before sync() runs.
// sync() creates missing tables but never changes existing ones, so this adds
// new columns and replaces the old two-role rule. Every step checks first and
// is safe to run on every start.
const { ROLES } = require('../constants/roles')

const LEGACY_ROLE = 'Site Officer'

async function tableExists(qi, table) {
  try {
    await qi.describeTable(table)
    return true
  } catch {
    return false
  }
}

// The users.role column used to be an ENUM('Nodal Officer', 'Site Officer'):
// a CHECK constraint on SQL Server, an enum type on Postgres. Both would
// reject the new roles.
async function dropRoleEnum(sequelize) {
  if (sequelize.getDialect() === 'mssql') {
    const [constraints] = await sequelize.query(`
      SELECT cc.name FROM sys.check_constraints cc
      JOIN sys.columns c ON c.object_id = cc.parent_object_id AND c.column_id = cc.parent_column_id
      WHERE cc.parent_object_id = OBJECT_ID('users') AND c.name = 'role'`)
    for (const { name } of constraints) {
      await sequelize.query(`ALTER TABLE [users] DROP CONSTRAINT [${name.replace(/]/g, ']]')}]`)
      console.log(`[db] dropped old role constraint ${name}`)
    }
  } else {
    const [[column]] = await sequelize.query(
      `SELECT data_type FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'role'`
    )
    if (column?.data_type === 'USER-DEFINED') {
      await sequelize.query(`ALTER TABLE "users" ALTER COLUMN "role" DROP DEFAULT`)
      await sequelize.query(`ALTER TABLE "users" ALTER COLUMN "role" TYPE VARCHAR(30) USING "role"::text`)
      await sequelize.query(`ALTER TABLE "users" ALTER COLUMN "role" SET DEFAULT '${ROLES.NODAL_OFFICER}'`)
      await sequelize.query(`DROP TYPE IF EXISTS "enum_users_role"`)
      console.log('[db] converted users.role from enum to text')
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

  if (await tableExists(qi, 'users')) {
    await dropRoleEnum(sequelize)
    const [, meta] = await sequelize.query(`UPDATE users SET role = :role WHERE role = :legacy`, {
      replacements: { role: ROLES.NODAL_OFFICER, legacy: LEGACY_ROLE },
    })
    const changed = typeof meta === 'number' ? meta : meta?.rowCount
    if (changed) console.log(`[db] moved ${changed} '${LEGACY_ROLE}' user(s) to '${ROLES.NODAL_OFFICER}'`)
  }

  for (const model of Object.values(models)) await addMissingColumns(qi, model)
}

module.exports = { upgradeDatabase }
