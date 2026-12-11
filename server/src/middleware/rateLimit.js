const { rateLimit } = require('express-rate-limit')

const MINUTE = 60 * 1000

const limiter = (windowMs, limit, message) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { error: message },
  })

// Per IP. The per-account lockout (5 wrong passwords) is enforced separately
// in the login controller, so guessing is limited both ways.
const loginLimiter = limiter(15 * MINUTE, 20, 'Too many sign-in attempts. Please wait 15 minutes and try again.')

const passwordResetLimiter = limiter(15 * MINUTE, 5, 'Too many reset requests. Please wait 15 minutes and try again.')

const refreshLimiter = limiter(MINUTE, 30, 'Too many requests. Please slow down.')

module.exports = { loginLimiter, passwordResetLimiter, refreshLimiter }
