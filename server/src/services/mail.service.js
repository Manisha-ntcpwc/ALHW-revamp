const nodemailer = require('nodemailer')
const config = require('../config/auth')

let transporter

function getTransporter() {
  if (transporter !== undefined) return transporter
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env
  transporter = SMTP_HOST
    ? nodemailer.createTransport({
        host: SMTP_HOST,
        port: Number(SMTP_PORT) || 587,
        secure: Number(SMTP_PORT) === 465,
        auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASS } : undefined,
      })
    : null
  return transporter
}

const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

// Email is off unless MAIL_ENABLED=true, so a local or test setup never
// mails real users even when SMTP settings are present.
const mailEnabled = () => process.env.MAIL_ENABLED === 'true'

// Resolves true when the message was handed to the mail server, false when
// it was only logged.
async function sendMail({ to, subject, html, text }) {
  if (!mailEnabled()) {
    // The body holds one-time links: log it only outside production
    const body = config.isProduction ? '' : `\n  ${text}`
    console.info(`[mail] MAIL_ENABLED is off, message not sent.\n  To: ${to}\n  Subject: ${subject}${body}`)
    return false
  }
  const smtp = getTransporter()
  if (!smtp) {
    if (config.isProduction) throw new Error('SMTP is not configured')
    // Local work without a mail server: show the message in the server log
    console.info(`[mail] SMTP not configured, message not sent.\n  To: ${to}\n  Subject: ${subject}\n  ${text}`)
    return false
  }
  await smtp.sendMail({ from: process.env.MAIL_FROM || process.env.SMTP_USER, to, subject, html, text })
  return true
}

function sendPasswordResetEmail(user, link) {
  const minutes = config.passwordReset.ttlMin
  const name = escapeHtml(user.userName)
  return sendMail({
    to: user.email,
    subject: 'ALHW Portal - Reset your password',
    text: `Dear ${user.userName},\n\nA password reset was requested for your ALHW Portal account (${user.loginId}).\nOpen this link within ${minutes} minutes to choose a new password:\n${link}\n\nThe link works only once. If you did not ask for this, ignore this email; your password stays the same.\n\nThis is an auto-generated email. Please do not reply.`,
    html: `<p>Dear ${name},</p>
<p>A password reset was requested for your <strong>ALHW Portal</strong> account (<strong>${escapeHtml(user.loginId)}</strong>).</p>
<p><a href="${escapeHtml(link)}">Choose a new password</a></p>
<p>The link works once and expires in ${minutes} minutes. If you did not ask for this, ignore this email; your password stays the same.</p>
<p>This is an auto-generated email. Please do not reply.</p>
<p>Andaman Lakshadweep Harbour Works<br/>Ministry of Ports, Shipping and Waterways</p>`,
  })
}

module.exports = { sendMail, sendPasswordResetEmail }
