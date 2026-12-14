import { getAuthState } from '../stores/useAuthStore'

const API_BASE = '/api'

export const SESSION_EXPIRED_NOTICE = 'Your session has expired. Please sign in again.'

export class ApiError extends Error {
  constructor(status, message, details) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    if (details) this.details = details
  }
}

// body is sent as JSON; rawBody (a File or Blob) as it is. responseType
// 'blob' returns the response's bytes (file downloads).
async function send(path, { method = 'GET', body, rawBody, headers: extraHeaders, responseType = 'json', token, keepalive } = {}) {
  const headers = { Accept: responseType === 'json' ? 'application/json' : '*/*', ...extraHeaders }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  let res
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: rawBody ?? (body === undefined ? undefined : JSON.stringify(body)),
      // Same-origin requests carry the httpOnly refresh cookie
      credentials: 'same-origin',
      keepalive,
    })
  } catch {
    throw new ApiError(0, 'Cannot reach the server. Check your connection and try again.')
  }

  if (res.status === 204) return null
  if (res.ok && responseType === 'blob') return res.blob()
  const data = await res.json().catch(() => null)
  if (!res.ok) throw new ApiError(res.status, data?.error || `Request failed (${res.status})`, data?.details)
  return data
}

// Requests that fail together share one refresh
let refreshing = null

// Gets a new access token for this tab's session. When the server refuses
// (session ended, account deactivated) the tab is signed out with a notice.
export function refreshSession() {
  if (!refreshing) {
    const { sessionId } = getAuthState()
    refreshing = (async () => {
      if (!sessionId) throw new ApiError(401, 'This tab is not signed in')
      try {
        const data = await send('/auth/refresh', { method: 'POST', body: { sessionId } })
        getAuthState().setAccessToken(data.accessToken, data.user)
        return data.accessToken
      } catch (err) {
        if (err.status === 401) getAuthState().clearSession(SESSION_EXPIRED_NOTICE)
        throw err
      }
    })().finally(() => {
      refreshing = null
    })
  }
  return refreshing
}

// A signed-in request: on 401 it renews the session once and tries again
export async function apiRequest(path, options = {}) {
  const { accessToken } = getAuthState()
  try {
    return await send(path, { ...options, token: accessToken })
  } catch (err) {
    if (err.status !== 401 || !accessToken) throw err
    const token = await refreshSession()
    return send(path, { ...options, token })
  }
}

// A request that needs no sign-in (login, password reset)
export const publicRequest = send

export const api = {
  get: (path) => apiRequest(path),
  post: (path, body) => apiRequest(path, { method: 'POST', body }),
  put: (path, body) => apiRequest(path, { method: 'PUT', body }),
  patch: (path, body) => apiRequest(path, { method: 'PATCH', body }),
  delete: (path) => apiRequest(path, { method: 'DELETE' }),
}
