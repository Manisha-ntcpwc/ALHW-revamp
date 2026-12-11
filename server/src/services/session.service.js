const crypto = require('crypto')
const jwt = require('jsonwebtoken')
const { Op } = require('sequelize')
const { UserSession } = require('../models')
const config = require('../config/auth')

const sha256 = (value) => crypto.createHash('sha256').update(value).digest('hex')
const newRefreshToken = () => crypto.randomBytes(32).toString('base64url')

const cookieName = (sessionId) => `${config.refreshCookiePrefix}${sessionId}`

function cookieOptions(maxAgeMs) {
  return {
    httpOnly: true,
    secure: config.cookieSecure,
    sameSite: 'strict',
    path: config.refreshCookiePath,
    ...(maxAgeMs !== undefined ? { maxAge: maxAgeMs } : {}),
  }
}

function setRefreshCookie(res, session, token) {
  res.cookie(cookieName(session.id), token, cookieOptions(session.expiresAt.getTime() - Date.now()))
}

function clearRefreshCookie(res, sessionId) {
  res.clearCookie(cookieName(sessionId), cookieOptions())
}

const readRefreshCookie = (req, sessionId) => req.cookies?.[cookieName(sessionId)]

// The access token carries only what every request needs; the user's current
// role and status are re-read from the database on each request anyway.
function signAccessToken(user, session) {
  return jwt.sign(
    { sub: String(user.id), sid: session.id, role: user.role },
    config.jwtAccessSecret,
    { expiresIn: `${config.accessTokenTtlMin}m`, algorithm: 'HS256' }
  )
}

function verifyAccessToken(token) {
  return jwt.verify(token, config.jwtAccessSecret, { algorithms: ['HS256'] })
}

async function createSession(user, req) {
  const token = newRefreshToken()
  const session = await UserSession.create({
    userId: user.id,
    refreshTokenHash: sha256(token),
    expiresAt: new Date(Date.now() + config.sessionMaxMin * 60 * 1000),
    ipAddress: req.ip?.slice(0, 64) || null,
    userAgent: req.get('user-agent')?.slice(0, 255) || null,
  })
  return { session, token }
}

// Swaps the session's refresh token for a new one. Returns the new token, or
// null when the presented token is not (or no longer) valid for the session.
// A token replaced longer ago than the grace period being used again means it
// was copied, so the session is ended.
async function rotateSession(session, presentedToken) {
  const presentedHash = sha256(presentedToken)
  const now = Date.now()

  const isCurrent = presentedHash === session.refreshTokenHash
  const isRecentPrevious =
    presentedHash === session.previousTokenHash &&
    session.rotatedAt &&
    now - session.rotatedAt.getTime() <= config.refreshGraceMs

  if (!isCurrent && !isRecentPrevious) {
    if (presentedHash === session.previousTokenHash) await revokeSession(session, 'refresh_token_reuse')
    return null
  }

  const token = newRefreshToken()
  await session.update({
    previousTokenHash: isCurrent ? session.refreshTokenHash : session.previousTokenHash,
    refreshTokenHash: sha256(token),
    rotatedAt: new Date(now),
  })
  return token
}

async function revokeSession(session, reason) {
  if (session.revokedAt) return
  await session.update({ revokedAt: new Date(), revokedReason: reason })
}

// Ends every open session of a user, optionally keeping one (the caller's)
async function revokeUserSessions(userId, reason, { exceptSessionId } = {}) {
  const where = { userId, revokedAt: null }
  if (exceptSessionId) where.id = { [Op.ne]: exceptSessionId }
  await UserSession.update({ revokedAt: new Date(), revokedReason: reason }, { where })
}

module.exports = {
  sha256,
  signAccessToken,
  verifyAccessToken,
  createSession,
  rotateSession,
  revokeSession,
  revokeUserSessions,
  setRefreshCookie,
  clearRefreshCookie,
  readRefreshCookie,
}
