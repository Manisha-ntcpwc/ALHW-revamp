const { User } = require('../models')
const { revokeUserSessions } = require('../services/session.service')
const { checkMasterValues } = require('../services/master.service')
const { checkPassword } = require('../utils/passwordPolicy')
const { badRequest } = require('../utils/httpError')
const { pick, requireString, checkPhone } = require('../utils/validate')

// What users may change about themselves. Email, role and status
// are managed by the Super Admin.
const SELF_EDITABLE = ['title', 'userName', 'designation', 'phone']

exports.getProfile = async (req, res) => {
  res.json(req.user.toPublic())
}

exports.updateProfile = async (req, res) => {
  const changes = pick(req.body, SELF_EDITABLE)
  if (changes.userName !== undefined) requireString(changes.userName, 'Name')
  checkPhone(changes.phone)
  if (changes.title !== req.user.title) await checkMasterValues([[changes.title, 'titles', 'Title']])

  await req.user.update(changes)
  res.json(req.user.toPublic())
}

exports.changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body ?? {}
  if (typeof currentPassword !== 'string' || !currentPassword) throw badRequest('Current password is required')

  const policyError = checkPassword(newPassword)
  if (policyError) throw badRequest(policyError)
  if (newPassword === currentPassword) throw badRequest('The new password must be different from the current one')

  const user = await User.scope('withSecrets').findByPk(req.user.id)
  if (!(await user.checkPassword(currentPassword))) throw badRequest('Current password is incorrect')

  user.password = newPassword
  await user.save()

  // Every other signed-in tab or device must sign in again; this one stays
  await revokeUserSessions(user.id, 'password_changed', { exceptSessionId: req.session.id })

  res.json({ message: 'Password changed. Other signed-in sessions have been signed out.' })
}
