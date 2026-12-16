require('dotenv').config()
// require('./src/services/mail.service').verifyMailConfig()
const app = require('./src/app')
const { sequelize, ...models } = require('./src/models')
const { upgradeDatabase } = require('./src/db/upgrade')
const { ensureSuperAdmin } = require('./src/db/superAdmin')
const { seedLookups } = require('./src/db/lookups')

const PORT = process.env.PORT || 5000

async function start() {
  await sequelize.authenticate()
  console.log('Database connected')

  await upgradeDatabase(sequelize, models)
  await sequelize.sync()
  console.log('Database synced')

  await seedLookups()

  await ensureSuperAdmin()

  // Express 5 hands listen errors (e.g. port already in use) to this callback
  app.listen(PORT, (err) => {
    if (err) {
      console.error(`Could not listen on port ${PORT}:`, err.message)
      process.exit(1)
    }
    console.log(`Server running on port ${PORT}`)
  })
}

// Without a working database the API cannot serve anything: stop with a clear
// error instead of starting a server that fails every request
start().catch((err) => {
  console.error('Startup failed:', err)
  process.exit(1)
})
