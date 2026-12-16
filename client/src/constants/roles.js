// Mirrors server/src/constants/roles.js. The client uses roles only to decide
// what to show; the server enforces every permission.
// These are the roles with rules of their own; the list to choose from is
// useMasters().userRoles.
export const ROLES = Object.freeze({
  NODAL_OFFICER: 'Nodal Officer',
  ADMIN: 'Admin',
  SUPER_ADMIN: 'Super Admin',
})

export const ALL_ROLES = Object.values(ROLES)

export const canManageUsers = (user) => user?.role === ROLES.SUPER_ADMIN
export const canAddProject = (user) => user?.role === ROLES.NODAL_OFFICER
export const canRaiseDropRequest = (user) => user?.role === ROLES.NODAL_OFFICER
// Nodal Officers decide too for now (DROP_DECIDER_ROLES on the server)
const DROP_DECIDER_ROLES = [ROLES.ADMIN, ROLES.SUPER_ADMIN, ROLES.NODAL_OFFICER]
export const canDecideDropRequest = (user) => DROP_DECIDER_ROLES.includes(user?.role)
