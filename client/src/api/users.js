const BASE = '/api/users'

async function request(path, options) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  const body = await res.json().catch(() => null)
  if (!res.ok) throw new Error(body?.error || `Request failed (${res.status})`)
  return body
}

export const listUsers = () => request('')

export const createUser = (form) =>
  request('', { method: 'POST', body: JSON.stringify(form) })

export const updateUser = (id, form) =>
  request(`/${id}`, { method: 'PUT', body: JSON.stringify(form) })

export const setUserStatus = (id, active) =>
  request(`/${id}/status`, { method: 'PATCH', body: JSON.stringify({ active }) })
