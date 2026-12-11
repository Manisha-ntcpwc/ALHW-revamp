// The one password rule, used wherever a password is set (profile change,
// reset link). The client shows the same rules but the server decides.
const MIN_LENGTH = 8
const MAX_LENGTH = 64 // bcrypt only uses the first 72 bytes

const RULES = [
  { test: (p) => p.length >= MIN_LENGTH, message: `at least ${MIN_LENGTH} characters` },
  { test: (p) => p.length <= MAX_LENGTH, message: `at most ${MAX_LENGTH} characters` },
  { test: (p) => /[a-z]/.test(p), message: 'a lowercase letter' },
  { test: (p) => /[A-Z]/.test(p), message: 'an uppercase letter' },
  { test: (p) => /\d/.test(p), message: 'a number' },
  { test: (p) => /[^A-Za-z0-9]/.test(p), message: 'a special character' },
]

// Returns null when the password is acceptable, else a message for the user
function checkPassword(password) {
  if (typeof password !== 'string' || !password) return 'Password is required'
  const missing = RULES.filter((r) => !r.test(password)).map((r) => r.message)
  return missing.length ? `Password must have ${missing.join(', ')}` : null
}

module.exports = { checkPassword }
