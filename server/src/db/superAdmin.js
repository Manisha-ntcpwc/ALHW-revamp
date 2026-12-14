const { User } = require('../models')
const { ROLES } = require('../constants/roles')

// Creates the first Super Admin from SUPERADMIN_* settings when the portal has
// none. Once one exists the settings are ignored, so they can (and should) be
// removed from the environment after the first start. Starting data (master
// lists, sample projects) comes from the scripts in database/sqlserver.
async function ensureSuperAdmin() {
  if (await User.findOne({ where: { role: ROLES.SUPER_ADMIN } })) return

  const { SUPERADMIN_LOGIN_ID, SUPERADMIN_EMAIL, SUPERADMIN_PASSWORD, SUPERADMIN_NAME } = process.env
  if (!SUPERADMIN_LOGIN_ID || !SUPERADMIN_EMAIL || !SUPERADMIN_PASSWORD) {
    console.warn('[setup] No Super Admin exists. Set SUPERADMIN_LOGIN_ID, SUPERADMIN_EMAIL and SUPERADMIN_PASSWORD to create one.')
    return
  }

  await User.create({
    loginId: SUPERADMIN_LOGIN_ID,
    email: SUPERADMIN_EMAIL,
    password: SUPERADMIN_PASSWORD,
    userName: SUPERADMIN_NAME || 'Super Admin',
    designation: 'Super Admin',
    role: ROLES.SUPER_ADMIN,
    active: true,
  })
  console.log(`[setup] created Super Admin ${SUPERADMIN_LOGIN_ID}`)
}

module.exports = { ensureSuperAdmin }
