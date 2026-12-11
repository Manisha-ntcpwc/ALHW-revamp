import { api, publicRequest } from './client'
import { getAuthState } from '../stores/useAuthStore'

export async function login({ identifier, password, captchaToken }) {
  const data = await publicRequest('/auth/login', {
    method: 'POST',
    body: { identifier, password, captchaToken },
  })
  getAuthState().signIn(data)
  return data.user
}

/**
 * Signs this tab out. The server session is ended too (unless keepServerSession,
 * used when a duplicated tab only shares the original tab's session). The
 * local sign-out never waits for the network and never fails.
 */
export function logout({ reason = 'logout', notice = '', keepServerSession = false } = {}) {
  const { sessionId } = getAuthState()
  if (sessionId && !keepServerSession) {
    // keepalive lets the request finish even if the page is closing
    publicRequest('/auth/logout', { method: 'POST', body: { sessionId, reason }, keepalive: true }).catch(() => {})
  }
  getAuthState().clearSession(notice)
}

export const fetchCurrentUser = () => api.get('/auth/me')

export const requestPasswordReset = ({ email, captchaToken }) =>
  publicRequest('/auth/forgot-password', { method: 'POST', body: { email, captchaToken } })

export const checkResetToken = (token) =>
  publicRequest('/auth/reset-password/check', { method: 'POST', body: { token } })

export const resetPassword = ({ token, password }) =>
  publicRequest('/auth/reset-password', { method: 'POST', body: { token, password } })
