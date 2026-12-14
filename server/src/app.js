const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const morgan = require('morgan')
const cookieParser = require('cookie-parser')
const { requireAuth } = require('./middleware/auth')
const { HttpError } = require('./utils/httpError')
const healthRoutes = require('./routes/health.routes')
const authRoutes = require('./routes/auth.routes')
const profileRoutes = require('./routes/profile.routes')
const userRoutes = require('./routes/user.routes')
const projectRoutes = require('./routes/project.routes')
const masterRoutes = require('./routes/master.routes')

const app = express()

// Behind nginx / Vercel / Railway: trust the first proxy, so req.ip (used by
// the rate limits) is the visitor's address, not the proxy's
app.set('trust proxy', Number(process.env.TRUST_PROXY_HOPS ?? 1))
app.disable('x-powered-by')

app.use(helmet())

// The web app normally reaches the API through a same-origin proxy (/api), so
// CORS stays off unless CORS_ORIGIN lists the origins allowed to call it.
const corsOrigins = (process.env.CORS_ORIGIN || '').split(',').map((o) => o.trim()).filter(Boolean)
if (corsOrigins.length) app.use(cors({ origin: corsOrigins, credentials: true }))

app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'))
app.use(express.json({ limit: '100kb' }))
app.use(cookieParser())

// Public routes
app.use('/api', healthRoutes)
app.use('/api/auth', authRoutes)

// Everything below needs a signed-in user
app.use('/api/profile', requireAuth, profileRoutes)
app.use('/api/users', requireAuth, userRoutes)
app.use('/api/projects', requireAuth, projectRoutes)
app.use('/api/masters', requireAuth, masterRoutes)

app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }))

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message, ...(err.details ? { details: err.details } : {}) })
  }
  if (err.name === 'SequelizeValidationError' || err.name === 'SequelizeUniqueConstraintError') {
    return res.status(400).json({ error: err.errors?.map((e) => e.message).join('; ') || 'Invalid data' })
  }
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON body' })
  if (err.type === 'entity.too.large') return res.status(413).json({ error: 'The upload is too large' })

  // Unexpected: log the detail, never send it to the browser
  console.error(err)
  res.status(500).json({ error: 'Something went wrong. Please try again.' })
})

module.exports = app
