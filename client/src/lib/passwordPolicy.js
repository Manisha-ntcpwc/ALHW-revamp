// Mirrors server/src/utils/passwordPolicy.js so the form can show progress;
// the server still decides.
export const PASSWORD_RULES = [
  { label: '8 to 64 characters', test: (p) => p.length >= 8 && p.length <= 64 },
  { label: 'A lowercase letter', test: (p) => /[a-z]/.test(p) },
  { label: 'An uppercase letter', test: (p) => /[A-Z]/.test(p) },
  { label: 'A number', test: (p) => /\d/.test(p) },
  { label: 'A special character', test: (p) => /[^A-Za-z0-9]/.test(p) },
]

export const meetsPasswordPolicy = (password) => PASSWORD_RULES.every((r) => r.test(password))
