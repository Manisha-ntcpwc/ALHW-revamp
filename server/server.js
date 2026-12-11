require('dotenv').config()
const app = require('./src/app')
const { sequelize, User } = require('./src/models')
const userSeed = require('./src/seed/users.seed')

const PORT = process.env.PORT || 5000

async function start() {
  try {
    await sequelize.authenticate()
    console.log('Database connected')

    await sequelize.sync()
    console.log('Database synced')

    const count = await User.count()
    if (count === 0) {
      await User.bulkCreate(userSeed)
      console.log(`Seeded ${userSeed.length} users`)
    }
  } catch (err) {
    console.error('DB setup failed:', err.message)
  }

  app.listen(PORT, () => console.log(`Server running on port ${PORT}`))
}

start()
