require('dotenv').config()
const app = require('./src/app')
const { sequelize, User } = require('./src/models')
const userSeed = require('./src/seed/users.seed')

const PORT = process.env.PORT || 5000

// Schema is owned by sequelize-cli migrations (run as a separate deploy
// step — see package.json's "migrate" script / the Docker/Railway start
// command) — not by sequelize.sync(), so changes are versioned and
// reviewable instead of inferred from the model at boot.
async function start() {
  try {
    await sequelize.authenticate()
    console.log('Database connected')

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
