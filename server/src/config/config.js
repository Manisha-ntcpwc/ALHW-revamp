require('dotenv').config()

const common = {
  dialect: 'postgres',
  dialectOptions:
    process.env.DB_SSL === 'true'
      ? { ssl: { require: true, rejectUnauthorized: false } }
      : {},
}

// Same connection rules as src/config/database.js (the app's own runtime
// connection) — kept in sync manually since sequelize-cli needs its own
// plain-object config format, not a Sequelize instance.
const connection = process.env.DATABASE_URL
  ? { use_env_variable: 'DATABASE_URL', ...common }
  : {
      username: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT) || 5432,
      ...common,
    }

module.exports = {
  development: connection,
  test: connection,
  production: connection,
}
