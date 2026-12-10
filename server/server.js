require('dotenv').config()
const app = require('./src/app')
const { sequelize } = require('./src/models')

const PORT = process.env.PORT || 5000

async function start() {
  try {
    await sequelize.authenticate()
    console.log('Database connected')
  } catch (err) {
    console.error('DB connection failed:', err.message)
  }
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`))
}

start()
