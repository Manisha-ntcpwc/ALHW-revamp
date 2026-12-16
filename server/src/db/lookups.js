// Fills the lookup tables of the master table spec when they are empty, and
// sets password_status for users who changed their password before the
// column existed. Safe to run on every start.
const { Op } = require('sequelize')
const { MmtProjectStage, MmtUserRole, User } = require('../models')
const { ROLES } = require('../constants/roles')

// Ids and names as the spec gives them
const PROJECT_STAGES = [
  [0, 'Not Started'],
  [1, 'Project Planning'],
  [2, 'Under Tendering'],
  [3, 'Under Implementation'],
  [4, 'Completed'],
]

const USER_ROLES = [
  [ROLES.SUPER_ADMIN, 'SA'],
  [ROLES.ADMIN, 'ADMIN'],
  [ROLES.NODAL_OFFICER, 'NO'],
]

async function seedLookups() {
  // MmtProjectStage is undefined until its model is added and exported
  if (MmtProjectStage && !(await MmtProjectStage.count())) {
    await MmtProjectStage.bulkCreate(PROJECT_STAGES.map(([id, name]) => ({ id, name })))
    console.log('[db] filled mmt_project_stage')
  }
  if (!(await MmtUserRole.count())) {
    // One at a time so the model's hooks run; created_by is required (0 = loaded by the system)
    for (const [name, roleCode] of USER_ROLES) {
      await MmtUserRole.create({ name, roleCode, createdBy: 0 })
    }
    console.log('[db] filled mmt_user_role')
  }

  const [marked] = await User.update(
    { passwordStatus: true },
    { where: { passwordStatus: false, passwordChangedAt: { [Op.ne]: null } }, hooks: false }
  )
  if (marked) console.log(`[db] set password_status for ${marked} user(s) who had changed their password`)
}

module.exports = { seedLookups }