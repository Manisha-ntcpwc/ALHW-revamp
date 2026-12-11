const { badRequest } = require('./httpError')

// Copies only the listed keys that are present in body, trimming strings, so
// a request can never set fields it is not allowed to (role, active, ...).
function pick(body, keys) {
  const out = {}
  for (const key of keys) {
    if (body?.[key] === undefined) continue
    const value = body[key]
    out[key] = typeof value === 'string' ? value.trim() : value
  }
  return out
}

function requireString(value, label) {
  if (typeof value !== 'string' || !value.trim()) throw badRequest(`${label} is required`)
  return value.trim()
}

function parseId(value, label = 'id') {
  const id = Number(value)
  if (!Number.isInteger(id) || id <= 0) throw badRequest(`Invalid ${label}`)
  return id
}

const PHONE = /^[0-9+\-\s]{7,20}$/

function checkPhone(phone) {
  if (phone && !PHONE.test(phone)) throw badRequest('Enter a valid phone number')
}

module.exports = { pick, requireString, parseId, checkPhone }
