// Mirrors server/src/constants/roles.js. The client uses roles only to decide
// what to show; the server enforces every permission.
export const ROLES = Object.freeze({
  NODAL_OFFICER: 'Nodal Officer',
  ADMIN: 'Admin',
  SUPER_ADMIN: 'Super Admin',
})

export const ALL_ROLES = Object.freeze(Object.values(ROLES))

export const canManageUsers = (user) => user?.role === ROLES.SUPER_ADMIN
export const canRaiseDropRequest = (user) => user?.role === ROLES.NODAL_OFFICER
export const canDecideDropRequest = (user) => user?.role === ROLES.ADMIN || user?.role === ROLES.SUPER_ADMIN
