const crypto = require('crypto')
const { User } = require('../models')
const { ALL_ROLES, ROLES } = require('../constants/roles')
const { issuePasswordReset } = require('../services/passwordReset.service')
const { revokeUserSessions } = require('../services/session.service')
const { badRequest, conflict, notFound } = require('../utils/httpError')
const { pick, requireString, parseId, checkPhone } = require('../utils/validate')

const EDITABLE = ['title', 'userName', 'designation', 'email', 'phone', 'role']

// Login IDs follow ALHW_NN, but NN isn't tied to the row id (legacy/seeded
// users have arbitrary numbers), so the next one is the highest numeric
// suffix + 1.
async function nextLoginId() {
  const users = await User.findAll({ attributes: ['loginId'] })
  const max = users.reduce((m, u) => {
    const match = /^ALHW_(\d+)$/.exec(u.loginId || '')
    const n = match ? parseInt(match[1], 10) : NaN
    return Number.isFinite(n) && n > m ? n : m
  }, 0)
  return `ALHW_${String(max + 1).padStart(2, '0')}`
}

function checkRole(role) {
  if (role !== undefined && !ALL_ROLES.includes(role)) throw badRequest(`Role must be one of: ${ALL_ROLES.join(', ')}`)
}

async function ensureEmailFree(email, exceptId) {
  const existing = await User.findOne({ where: { email } })
  if (existing && existing.id !== exceptId) throw conflict('A user with this email already exists')
}

async function findUser(id) {
  const user = await User.findByPk(parseId(id, 'user id'))
  if (!user) throw notFound('User not found')
  return user
}

// A Super Admin cannot demote or deactivate themselves, so the portal always
// keeps at least one
function guardSelf(req, user, { role, active }) {
  if (user.id !== req.user.id) return
  if (role !== undefined && role !== ROLES.SUPER_ADMIN) throw badRequest('You cannot change your own role')
  if (active === false) throw badRequest('You cannot deactivate your own account')
}

exports.listUsers = async (req, res) => {
  const users = await User.findAll({ order: [['id', 'ASC']] })
  res.json(users.map((u) => u.toPublic()))
}

// New accounts get an unguessable random password and an emailed link to set
// their own; nobody (the Super Admin included) ever knows it.
exports.createUser = async (req, res) => {
  const data = pick(req.body, EDITABLE)
  requireString(data.userName, 'Name')
  requireString(data.email, 'Email')
  requireString(data.role, 'Role')
  checkRole(data.role)
  checkPhone(data.phone)
  await ensureEmailFree(data.email)

  let user
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      user = await User.create({
        ...data,
        loginId: await nextLoginId(),
        password: crypto.randomBytes(24).toString('base64url'),
        active: true,
      })
      break
    } catch (err) {
      // Email was checked above, so a unique-constraint error here means
      // another request took the same login ID: recompute and retry
      if (err.name !== 'SequelizeUniqueConstraintError' || attempt === 2) throw err
    }
  }

  let inviteSent = false
  try {
    inviteSent = await issuePasswordReset(user)
  } catch (err) {
    console.error('[users] could not email the set-password link:', err.message)
  }

  res.status(201).json({ ...user.toPublic(), inviteSent })
}

exports.updateUser = async (req, res) => {
  const user = await findUser(req.params.id)
  const changes = pick(req.body, EDITABLE)
  if (changes.userName !== undefined) requireString(changes.userName, 'Name')
  if (changes.email !== undefined) {
    requireString(changes.email, 'Email')
    await ensureEmailFree(changes.email, user.id)
  }
  checkRole(changes.role)
  checkPhone(changes.phone)
  guardSelf(req, user, changes)

  const roleChanged = changes.role !== undefined && changes.role !== user.role
  await user.update(changes)
  // A new role must not keep working under the old one's open sessions
  if (roleChanged) await revokeUserSessions(user.id, 'role_changed')

  res.json(user.toPublic())
}

exports.setUserStatus = async (req, res) => {
  const { active } = req.body ?? {}
  if (typeof active !== 'boolean') throw badRequest('active must be true or false')

  const user = await findUser(req.params.id)
  guardSelf(req, user, { active })

  await user.update({ active })
  if (!active) await revokeUserSessions(user.id, 'deactivated')

  res.json(user.toPublic())
}

exports.sendResetLink = async (req, res) => {
  const user = await findUser(req.params.id)
  if (!user.active) throw badRequest('Activate the account before sending a reset link')
  const sent = await issuePasswordReset(user)
  res.json({
    sent,
    message: sent
      ? `A password reset link has been emailed to ${user.email}.`
      : 'A reset link was created, but email is turned off on this server, so nothing was sent.',
  })
}
