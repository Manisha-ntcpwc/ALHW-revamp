const ROLES = Object.freeze({
  NODAL_OFFICER: 'Nodal Officer',
  ADMIN: 'Admin',
  SUPER_ADMIN: 'Super Admin',
})

const ALL_ROLES = Object.freeze(Object.values(ROLES))

module.exports = { ROLES, ALL_ROLES }
