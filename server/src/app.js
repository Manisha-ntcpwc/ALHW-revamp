const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const morgan = require('morgan')
const healthRoutes = require('./routes/health.routes')
const userRoutes = require('./routes/user.routes')
const authRoutes = require('./routes/auth.routes')

const app = express()

app.use(helmet())
app.use(cors())
app.use(morgan('dev'))
app.use(express.json())

app.use('/api', healthRoutes)
app.use('/api/users', userRoutes)
app.use('/api/auth', authRoutes)

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err)

  if (err.name === 'SequelizeValidationError' || err.name === 'SequelizeUniqueConstraintError') {
    const detail = err.errors?.map((e) => e.message).join('; ') || err.message
    return res.status(400).json({ error: detail })
  }

  res.status(err.status || 500).json({ error: err.message || 'Internal server error' })
})

module.exports = app
