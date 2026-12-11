const { Sequelize } = require('sequelize')
require('dotenv').config()

const common = {
  dialect: 'postgres',
  logging: false,
  dialectOptions:
    process.env.DB_SSL === 'true'
      ? { ssl: { require: true, rejectUnauthorized: false } }
      : {},
}

// Railway's Postgres plugin hands the app a single DATABASE_URL; fall back
// to discrete host/user/etc vars for anywhere that's set up that way instead.
const sequelize = process.env.DATABASE_URL
  ? new Sequelize(process.env.DATABASE_URL, common)
  : new Sequelize(process.env.DB_NAME, process.env.DB_USER, process.env.DB_PASSWORD, {
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT) || 5432,
      ...common,
    })

module.exports = sequelize
