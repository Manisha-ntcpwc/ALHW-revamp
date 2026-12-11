const { Sequelize } = require('sequelize')
require('dotenv').config()

// DB_DIALECT=mssql for SQL Server; defaults to postgres (Railway).
const dialect = process.env.DB_DIALECT === 'mssql' ? 'mssql' : 'postgres'

const dialectOptions =
  dialect === 'mssql'
    ? {
        options: {
          encrypt: true,
          trustServerCertificate: process.env.DB_TRUST_SERVER_CERT === 'true',
        },
      }
    : process.env.DB_SSL === 'true'
      ? { ssl: { require: true, rejectUnauthorized: false } }
      : {}

const common = { dialect, dialectOptions, logging: false }

const sequelize = process.env.DATABASE_URL
  ? new Sequelize(process.env.DATABASE_URL, common)
  : new Sequelize(process.env.DB_NAME, process.env.DB_USER, process.env.DB_PASSWORD, {
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT) || (dialect === 'mssql' ? 1433 : 5432),
      ...common,
    })

module.exports = sequelize
