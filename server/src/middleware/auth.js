const { User, UserSession } = require('../models')
const { verifyAccessToken } = require('../services/session.service')
const { unauthorized, forbidden } = require('../utils/httpError')

// Requires a valid access token whose session is still open and whose user is
// still active. Checking the session on every request means a sign-out,
// deactivation or password change takes effect at once, not when the token
// expires. Sets req.user (the User row) and req.session (the UserSession).
async function requireAuth(req, res, next) {
  const header = req.get('authorization') || ''
  const [scheme, token] = header.split(' ')
  if (scheme !== 'Bearer' || !token) throw unauthorized()

  let claims
  try {
    claims = verifyAccessToken(token)
  } catch {
    throw unauthorized('Session expired')
  }

  const session = await UserSession.findByPk(claims.sid)
  if (!session || !session.isUsable() || String(session.userId) !== claims.sub) {
    throw unauthorized('Session ended')
  }

  const user = await User.findByPk(session.userId)
  if (!user || !user.active) throw unauthorized('Account is inactive')

  req.user = user
  req.session = session
  next()
}

// Allows only the given roles; use after requireAuth
const requireRole = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user?.role)) throw forbidden()
  next()
}

module.exports = { requireAuth, requireRole }
