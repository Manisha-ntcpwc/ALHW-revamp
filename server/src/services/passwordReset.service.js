const crypto = require('crypto')
const { Op } = require('sequelize')
const { PasswordResetToken } = require('../models')
const config = require('../config/auth')
const { sha256 } = require('./session.service')
const { sendPasswordResetEmail } = require('./mail.service')

// Creates a one-time reset link for the user and emails it. Earlier unused
// links stop working, so only the newest email counts. Resolves true when the
// email was sent, false when email is turned off.
async function issuePasswordReset(user) {
  const token = crypto.randomBytes(32).toString('base64url')
  const now = new Date()

  await PasswordResetToken.update({ usedAt: now }, { where: { userId: user.id, usedAt: null } })
  await PasswordResetToken.create({
    userId: user.id,
    tokenHash: sha256(token),
    expiresAt: new Date(now.getTime() + config.passwordReset.ttlMin * 60 * 1000),
  })

  const link = `${config.passwordReset.appUrl}/reset-password?token=${encodeURIComponent(token)}`
  return sendPasswordResetEmail(user, link)
}

// The unused, unexpired reset record for a token, or null
function findUsableResetToken(token) {
  if (typeof token !== 'string' || !token) return null
  return PasswordResetToken.findOne({
    where: { tokenHash: sha256(token), usedAt: null, expiresAt: { [Op.gt]: new Date() } },
  })
}

module.exports = { issuePasswordReset, findUsableResetToken }
