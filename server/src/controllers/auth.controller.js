const { User } = require('../models')

exports.login = async (req, res) => {
  const { loginId, password } = req.body

  if (!loginId || !password) {
    return res.status(400).json({ error: 'loginId and password are required' })
  }

  const user = await User.scope('withPassword').findOne({ where: { loginId } })

  // Same message whether the login ID or the password is wrong, so a
  // failed attempt can't be used to probe which login IDs exist.
  if (!user || !(await user.checkPassword(password))) {
    return res.status(401).json({ error: 'Invalid login ID or password' })
  }

  if (!user.active) {
    return res.status(403).json({ error: 'This account has been deactivated' })
  }

  const { password: _password, ...safeUser } = user.toJSON()
  res.json(safeUser)
}
