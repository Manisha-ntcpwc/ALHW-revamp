const nodemailer = require('nodemailer')

// Email is "on" when SMTP_HOST is set and MAIL_ENABLED isn't "false".
// When off, sendMail() returns false and the UI shows the
// "email is turned off on this server" warning.
function isEmailEnabled() {
  return process.env.MAIL_ENABLED !== 'false' && Boolean(process.env.SMTP_HOST)
}

const escapeHtml = (s = '') =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

let transporter
function getTransport() {
  if (!transporter) {
    const port = Number(process.env.SMTP_PORT || 587)
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465, // 465 = implicit TLS, 587 = STARTTLS
      auth: process.env.SMTP_USER
        ? {
            user: process.env.SMTP_USER.trim(),
            // Gmail shows App passwords as "abcd efgh ijkl mnop"; remove the spaces
            pass: (process.env.SMTP_PASS || '').replace(/\s+/g, ''),
          }
        : undefined,
    })
  }
  return transporter
}

/** Returns true if the mail was handed to the SMTP server, false if email is off. Throws on SMTP errors. */
async function sendMail({ to, subject, text, html }) {
  if (!isEmailEnabled()) return false
  await getTransport().sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    to,
    subject,
    text,
    html,
  })
  return true
}

/** Call once at startup to catch bad SMTP settings early. */
async function verifyMailConfig() {
  if (!isEmailEnabled()) {
    const why = process.env.MAIL_ENABLED === 'false' ? 'MAIL_ENABLED=false in .env' : 'SMTP_HOST is not set in .env'
    console.warn(`[mail] emails are turned off (${why})`)
    return false
  }
  try {
    await getTransport().verify()
    console.log('[mail] SMTP connection OK')
    return true
  } catch (err) {
    console.error('[mail] SMTP check failed:', err.message)
    return false
  }
}

/**
 * Legacy helper — passwordReset.service.js builds its own email now.
 * Kept (and made self-contained) in case anything else still calls it.
 */
function sendPasswordResetEmail(user, link, minutes = 30) {
  const name = escapeHtml(user.userName)
  return sendMail({
    to: user.email,
    subject: 'ALHW Portal - Reset your password',
    text: `Dear ${user.userName},\n\nA password reset was requested for your ALHW Portal account (${user.email}).\nOpen this link within ${minutes} minutes to choose a new password:\n${link}\n\nThe link works only once. If you did not ask for this, ignore this email; your password stays the same.\n\nThis is an auto-generated email. Please do not reply.`,
    html: `<p>Dear ${name},</p>
<p>A password reset was requested for your <strong>ALHW Portal</strong> account (<strong>${escapeHtml(user.email)}</strong>).</p>
<p><a href="${escapeHtml(link)}">Choose a new password</a></p>
<p>The link works once and expires in ${minutes} minutes. If you did not ask for this, ignore this email; your password stays the same.</p>
<p>This is an auto-generated email. Please do not reply.</p>
<p>Andaman Lakshadweep Harbour Works<br/>Ministry of Ports, Shipping and Waterways</p>`,
  })
}

module.exports = { sendMail, isEmailEnabled, verifyMailConfig, sendPasswordResetEmail }