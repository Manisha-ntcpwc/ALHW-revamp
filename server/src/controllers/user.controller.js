const { User } = require('../models')

// New accounts get this temporary password (same as the seeded accounts);
// there's no email/SMS delivery yet, so the admin shares it out of band and
// the user is expected to change it after first sign-in.
const DEFAULT_PASSWORD = 'Welcome@123'

// Login IDs follow ALHW_NN, but NN isn't tied to the row id (legacy/seeded
// users have arbitrary numbers) — so the next one is the highest existing
// numeric suffix + 1, not derived from the new row's id.
async function nextLoginId() {
  const users = await User.findAll({ attributes: ['loginId'] })
  const max = users.reduce((m, u) => {
    const match = /^ALHW_(\d+)$/.exec(u.loginId || '')
    const n = match ? parseInt(match[1], 10) : NaN
    return Number.isFinite(n) && n > m ? n : m
  }, 0)
  return `ALHW_${String(max + 1).padStart(2, '0')}`
}

exports.listUsers = async (req, res) => {
  const users = await User.findAll({ order: [['id', 'ASC']] })
  res.json(users)
}

exports.createUser = async (req, res) => {
  const { title, userName, designation, role, email, phone } = req.body

  if (!userName || !email || !role) {
    return res.status(400).json({ error: 'userName, email and role are required' })
  }

  const existing = await User.findOne({ where: { email } })
  if (existing) {
    return res.status(409).json({ error: 'A user with this email already exists' })
  }

  const fullName = title ? `${title} ${userName}`.trim() : userName.trim()

  let user
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      user = await User.create({
        loginId: await nextLoginId(),
        password: DEFAULT_PASSWORD,
        userName: fullName,
        designation,
        role,
        email,
        phone,
        active: true,
      })
      break
    } catch (err) {
      // email uniqueness was already checked above, so a unique-constraint
      // error here means another request grabbed the same next loginId —
      // recompute and retry (rare race, not worth a DB-level lock for this
      // table's traffic).
      if (err.name !== 'SequelizeUniqueConstraintError' || attempt === 2) throw err
    }
  }

  const { password: _password, ...safeUser } = user.toJSON()
  res.status(201).json(safeUser)
}

exports.updateUser = async (req, res) => {
  const { id } = req.params
  const user = await User.findByPk(id)
  if (!user) return res.status(404).json({ error: 'User not found' })

  const { userName, designation, email, phone, role, active } = req.body

  if (email && email !== user.email) {
    const existing = await User.findOne({ where: { email } })
    if (existing) {
      return res.status(409).json({ error: 'A user with this email already exists' })
    }
  }

  await user.update({
    ...(userName !== undefined ? { userName } : {}),
    ...(designation !== undefined ? { designation } : {}),
    ...(email !== undefined ? { email } : {}),
    ...(phone !== undefined ? { phone } : {}),
    ...(role !== undefined ? { role } : {}),
    ...(active !== undefined ? { active } : {}),
  })

  res.json(user)
}

exports.setUserStatus = async (req, res) => {
  const { id } = req.params
  const { active } = req.body

  if (typeof active !== 'boolean') {
    return res.status(400).json({ error: 'active must be a boolean' })
  }

  const user = await User.findByPk(id)
  if (!user) return res.status(404).json({ error: 'User not found' })

  user.active = active
  await user.save()

  res.json(user)
}
