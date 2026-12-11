require('dotenv').config()
const app = require('./src/app')
const { sequelize, User } = require('./src/models')
const userSeed = require('./src/seed/users.seed')
const ensureUserPassword = require('./src/migrations/ensureUserPassword')

const PORT = process.env.PORT || 5000

async function start() {
  try {
    await sequelize.authenticate()
    console.log('Database connected')

    await ensureUserPassword(sequelize)
    await sequelize.sync()
    console.log('Database synced')

    const count = await User.count()
    if (count === 0) {
      // individualHooks so each row's beforeSave hook runs and hashes its
      // seed password — bulkCreate skips per-row hooks by default.
      await User.bulkCreate(userSeed, { individualHooks: true })
      console.log(`Seeded ${userSeed.length} users`)
    }
  } catch (err) {
    console.error('DB setup failed:', err.message)
  }

  app.listen(PORT, () => console.log(`Server running on port ${PORT}`))
}

start()
