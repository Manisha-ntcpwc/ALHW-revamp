const { User, Project } = require('../models')
const { ROLES } = require('../constants/roles')
const userSeed = require('./users.seed')
const projectSeed = require('./projects.seed')
const { checkPassword } = require('../utils/passwordPolicy')

// Demo data for an empty database. Demo users are added only when
// SEED_USER_PASSWORD is set (local setups), never in production.
async function seedIfEmpty() {
  if ((await User.count()) === 0) await seedDemoUsers()
  if ((await Project.count()) === 0) {
    await Project.bulkCreate(projectSeed)
    console.log(`[seed] added ${projectSeed.length} projects`)
  }
}

async function seedDemoUsers() {
  const password = process.env.SEED_USER_PASSWORD
  if (!password || process.env.NODE_ENV === 'production') {
    console.warn('[seed] Demo users skipped: set SEED_USER_PASSWORD (not in production) to add them.')
    return
  }
  const policyError = checkPassword(password)
  if (policyError) throw new Error(`SEED_USER_PASSWORD: ${policyError}`)

  // individualHooks so each row's beforeSave hook hashes its password
  await User.bulkCreate(userSeed.map((u) => ({ ...u, password })), { individualHooks: true })
  console.log(`[seed] added ${userSeed.length} demo users`)
}

// Creates the first Super Admin from SUPERADMIN_* settings when the portal has
// none. Once one exists the settings are ignored, so they can (and should) be
// removed from the environment after the first start.
async function ensureSuperAdmin() {
  if (await User.findOne({ where: { role: ROLES.SUPER_ADMIN } })) return

  const { SUPERADMIN_LOGIN_ID, SUPERADMIN_EMAIL, SUPERADMIN_PASSWORD, SUPERADMIN_NAME } = process.env
  if (!SUPERADMIN_LOGIN_ID || !SUPERADMIN_EMAIL || !SUPERADMIN_PASSWORD) {
    console.warn('[seed] No Super Admin exists. Set SUPERADMIN_LOGIN_ID, SUPERADMIN_EMAIL and SUPERADMIN_PASSWORD to create one.')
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
  console.log(`[seed] created Super Admin ${SUPERADMIN_LOGIN_ID}`)
}

module.exports = { seedIfEmpty, ensureSuperAdmin }
