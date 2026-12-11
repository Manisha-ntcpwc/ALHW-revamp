// Auth and session settings, read once from the environment. Secrets are
// required: the server refuses to start without them rather than falling back
// to a guessable default.

const isProduction = process.env.NODE_ENV === 'production'

function required(name) {
  const value = process.env[name]
  if (!value) throw new Error(`Missing required environment variable ${name}`)
  return value
}

function minutes(name, fallback) {
  const n = Number(process.env[name])
  return Number.isFinite(n) && n > 0 ? n : fallback
}

const cookieSecure = process.env.COOKIE_SECURE
  ? process.env.COOKIE_SECURE.trim().toLowerCase() === 'true'
  : isProduction

module.exports = {
  isProduction,
  jwtAccessSecret: required('JWT_ACCESS_SECRET'),
  accessTokenTtlMin: minutes('ACCESS_TOKEN_TTL_MIN', 15),
  // A session (one browser tab) lasts at most this long, however active
  sessionMaxMin: minutes('SESSION_MAX_MIN', 12 * 60),
  // A replaced refresh token still works this long, in case the response that
  // carried its replacement was lost on the way to the browser
  refreshGraceMs: 30 * 1000,
  cookieSecure,
  // Refresh cookies are only ever sent to the auth routes
  refreshCookiePath: '/api/auth',
  refreshCookiePrefix: 'alhw_rt_',

  recaptcha: {
    secret: process.env.RECAPTCHA_SECRET_KEY || '',
    minScore: Number(process.env.RECAPTCHA_MIN_SCORE) || 0.5,
  },

  lockout: {
    maxFailedAttempts: 5,
    lockMinutes: 15,
  },

  passwordReset: {
    ttlMin: minutes('PASSWORD_RESET_TTL_MIN', 30),
    // Public address of the web app, used to build the link in the email
    appUrl: (process.env.APP_URL || 'http://localhost:5173').replace(/\/+$/, ''),
  },
}
