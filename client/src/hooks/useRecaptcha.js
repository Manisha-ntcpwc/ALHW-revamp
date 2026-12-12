import { useCallback, useEffect } from 'react'

const SITE_KEY = import.meta.env.VITE_RECAPTCHA_SITE_KEY || ''

let scriptPromise = null

function loadScript() {
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(SITE_KEY)}`
      script.async = true
      script.onload = () => window.grecaptcha.ready(resolve)
      script.onerror = () => {
        scriptPromise = null
        reject(new Error('Could not load the captcha. Check your connection and reload the page.'))
      }
      document.head.appendChild(script)
    })
  }
  return scriptPromise
}

/**
 * reCAPTCHA v3: invisible, no checkbox. Call execute(action) right before
 * submitting; it returns a one-time token the server checks with Google.
 * Without a site key (local work) it returns '' and the server, also without
 * a key, skips the check.
 */
export default function useRecaptcha() {
  useEffect(() => {
    if (SITE_KEY) loadScript().catch(() => {})
  }, [])

  return useCallback(async (action) => {
    if (!SITE_KEY) return ''
    await loadScript()
    try {
      return await window.grecaptcha.execute(SITE_KEY, { action })
    } catch (err) {
      const detail = typeof err === 'string' ? err : err?.message
      throw new Error(detail ? `Captcha check failed: ${detail}` : 'Captcha check failed. Please reload the page and try again.')
    }
  }, [])
}

export const recaptchaEnabled = !!SITE_KEY
