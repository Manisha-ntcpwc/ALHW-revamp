const config = require('../config/auth')
const { HttpError } = require('../utils/httpError')

const VERIFY_URL = 'https://www.google.com/recaptcha/api/siteverify'
const TIMEOUT_MS = 5000

let warnedDisabled = false

// Checks a reCAPTCHA v3 token for the expected action. Throws an HttpError
// when the check fails, so routes just await it.
//
// Without RECAPTCHA_SECRET_KEY the check is skipped outside production (local
// work) and refused in production, so a missing key can never quietly turn
// the captcha off on a live server.
async function verifyRecaptcha(token, expectedAction, remoteIp) {
  if (!config.recaptcha.secret) {
    if (config.isProduction) throw new HttpError(503, 'Captcha is not configured on the server')
    if (!warnedDisabled) {
      console.warn('[recaptcha] RECAPTCHA_SECRET_KEY is not set: captcha checks are skipped (development only)')
      warnedDisabled = true
    }
    return
  }

  if (typeof token !== 'string' || !token) {
    throw new HttpError(400, 'Captcha verification is required. Please reload the page and try again.')
  }

  const body = new URLSearchParams({ secret: config.recaptcha.secret, response: token })
  if (remoteIp) body.append('remoteip', remoteIp)

  let result
  try {
    const res = await fetch(VERIFY_URL, { method: 'POST', body, signal: AbortSignal.timeout(TIMEOUT_MS) })
    result = await res.json()
  } catch (err) {
    console.error('[recaptcha] verification request failed:', err.message)
    throw new HttpError(503, 'Could not verify the captcha. Please try again.')
  }

  const ok = result.success && result.action === expectedAction && Number(result.score) >= config.recaptcha.minScore

  if (!ok) {
    console.warn('[recaptcha] rejected', {
      action: result.action,
      expectedAction,
      score: result.score,
      errors: result['error-codes'],
    })
    throw new HttpError(400, 'Captcha verification failed. Please try again.')
  }
}

module.exports = { verifyRecaptcha }
