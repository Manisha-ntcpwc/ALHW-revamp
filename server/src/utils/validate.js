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

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

// A YYYY-MM-DD date, or null when empty. Rejects impossible dates (2026-02-30).
function optionalDate(value, label) {
  if (value === undefined) return undefined
  if (value === null || value === '') return null
  const text = String(value).slice(0, 10)
  const parsed = new Date(`${text}T00:00:00Z`)
  if (!ISO_DATE.test(text) || Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== text) {
    throw badRequest(`${label} is not a valid date`)
  }
  return text
}

function requireDate(value, label) {
  const date = optionalDate(value, label)
  if (!date) throw badRequest(`${label} is required`)
  return date
}

// A number within [min, max], or null when empty
function optionalNumber(value, label, { min = -Infinity, max = Infinity, integer = false } = {}) {
  if (value === undefined) return undefined
  if (value === null || value === '') return null
  const n = Number(value)
  if (!Number.isFinite(n)) throw badRequest(`${label} must be a number`)
  if (integer && !Number.isInteger(n)) throw badRequest(`${label} must be a whole number`)
  if (n < min || n > max) {
    const range = max === Infinity ? `at least ${min}` : `between ${min} and ${max}`
    throw badRequest(`${label} must be ${range}`)
  }
  return n
}

function requireNumber(value, label, limits) {
  const n = optionalNumber(value, label, limits)
  if (n === null || n === undefined) throw badRequest(`${label} is required`)
  return n
}

// Trimmed text no longer than max, or null when empty
function optionalText(value, label, max) {
  if (value === undefined) return undefined
  if (value === null) return null
  if (typeof value !== 'string') throw badRequest(`${label} must be text`)
  const text = value.trim()
  if (text.length > max) throw badRequest(`${label} must be at most ${max} characters`)
  return text || null
}

// end on or after start (both YYYY-MM-DD, either may be empty)
function checkOrder(start, end, message) {
  if (start && end && end < start) throw badRequest(message)
}

// Rejects a date after today. "Today" is taken at the earliest time zone
// (UTC+14), so a user in India is never refused today's date because the
// server's clock is still on yesterday in UTC.
function notFuture(date, label) {
  const latest = new Date(Date.now() + 14 * 60 * 60 * 1000).toISOString().slice(0, 10)
  if (date && date > latest) throw badRequest(`${label} cannot be in the future`)
  return date
}

module.exports = {
  pick,
  requireString,
  parseId,
  checkPhone,
  optionalDate,
  requireDate,
  optionalNumber,
  requireNumber,
  optionalText,
  checkOrder,
  notFuture,
}
