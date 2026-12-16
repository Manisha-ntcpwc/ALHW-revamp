// Usage (from the server folder):
//   node scripts/check-reset-token.js <token-from-the-link>
// Tells you exactly why a reset link is rejected.
require('dotenv').config()
const crypto = require('crypto')
const { User, PasswordResetToken } = require('../src/models')

async function main() {
  const token = (process.argv[2] || '').trim()
  if (!token) return console.log('Pass the token: node scripts/check-reset-token.js <token>')

  console.log('Token length:', token.length, token.length === 43 ? '(OK)' : '(expected 43 — link may be cut or altered)')
  const hash = crypto.createHash('sha256').update(token).digest('hex')

  // SQL Server: GETDATE() = server local time, SYSUTCDATETIME() = UTC
  const [[db]] = await PasswordResetToken.sequelize.query('SELECT GETDATE() AS dbLocal, SYSUTCDATETIME() AS dbUtc')
  console.log('Node time (UTC):', new Date().toISOString())
  console.log('DB local time  :', db.dbLocal)
  console.log('DB UTC time    :', db.dbUtc)

  const rec = await PasswordResetToken.findOne({ where: { tokenHash: hash } })
  if (!rec) {
    console.log('\n❌ No row with this token. Either a newer link was issued (old ones are cancelled),')
    console.log('   or the token in the URL is not the one that was saved.')
    const latest = await PasswordResetToken.findAll({ order: [['id', 'DESC']], limit: 5, raw: true })
    console.log('\nLatest 5 token rows:')
    console.table(latest.map((r) => ({ id: r.id, userId: r.userId, purpose: r.purpose, usedAt: r.usedAt, expiresAt: r.expiresAt })))
    return
  }

  console.log('\nRow found:', { id: rec.id, userId: rec.userId, purpose: rec.purpose, usedAt: rec.usedAt, expiresAt: rec.expiresAt })
  if (rec.usedAt) console.log('❌ usedAt is set — already used or cancelled by a newer link (or the model gives usedAt a default value).')
  if (new Date(rec.expiresAt) <= new Date()) console.log('❌ Expired according to Node time — check for a timezone mismatch if it was just created.')

  const user = await User.findByPk(rec.userId)
  if (!user) console.log('❌ User not found')
  else if (!user.active) console.log('❌ User is not active — findValidToken rejects inactive users')

  if (!rec.usedAt && new Date(rec.expiresAt) > new Date() && user && user.active) {
    console.log('✅ Token is valid in the database. The problem is in the frontend or route — see the Network tab.')
  }
}

main()
  .catch((e) => console.error(e))
  .finally(() => process.exit())