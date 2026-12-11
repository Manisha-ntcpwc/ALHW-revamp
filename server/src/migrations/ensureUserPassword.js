const bcrypt = require('bcryptjs')
const { DataTypes } = require('sequelize')

// sequelize.sync() only creates tables that don't exist yet — it never adds
// columns to a table that's already there. If `users` was created by an
// older deploy (before the password column existed), this adds it and
// backfills a default password so existing accounts aren't locked out.
module.exports = async function ensureUserPassword(sequelize) {
  const qi = sequelize.getQueryInterface()
  const tables = await qi.showAllTables()
  if (!tables.map((t) => (typeof t === 'string' ? t : t.tableName)).includes('users')) {
    return // fresh table — sync() will create it with the password column already in place
  }

  const columns = await qi.describeTable('users')
  if (columns.password) return // already migrated

  console.log('users table is missing the password column — adding it')
  await qi.addColumn('users', 'password', { type: DataTypes.STRING(100), allowNull: true })

  const hashed = await bcrypt.hash(process.env.FALLBACK_USER_PASSWORD || 'Welcome@123', 10)
  await sequelize.query('UPDATE users SET password = :hashed WHERE password IS NULL', {
    replacements: { hashed },
  })

  await qi.changeColumn('users', 'password', { type: DataTypes.STRING(100), allowNull: false })
  console.log('users table migrated: password column added and backfilled')
}
