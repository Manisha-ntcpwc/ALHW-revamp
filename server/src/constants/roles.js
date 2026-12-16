// The roles the permission rules name. The list to choose from is mmt_user_role.
const ROLES = Object.freeze({
  NODAL_OFFICER: 'Nodal Officer',
  ADMIN: 'Admin',
  SUPER_ADMIN: 'Super Admin',
})

// Who approves or rejects drop requests; they also see everyone's requests.
// Nodal Officers are included for now: remove them here and in
// client/src/constants/roles.js to leave the decision to Admins.
const DROP_DECIDER_ROLES = Object.freeze([ROLES.ADMIN, ROLES.SUPER_ADMIN, ROLES.NODAL_OFFICER])

module.exports = { ROLES, DROP_DECIDER_ROLES }
