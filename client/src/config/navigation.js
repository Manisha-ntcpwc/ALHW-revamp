import { LayoutDashboard, Users, Boxes, FolderKanban, ListChecks, FilePlus2, ClipboardList, ListX, Database, FolderPlus } from 'lucide-react'
import { ROLES } from '../constants/roles'

// The one navigation list for the top bar and the sidebar. roles = who sees
// the item or sub-item (everyone when left out); the routes in App.jsx enforce the same rules.
export const NAV_ITEMS = [
  { key: 'dashboard', i18nKey: 'dashboard', icon: LayoutDashboard, to: '/' },
  {
    key: 'users',
    i18nKey: 'userManagement',
    icon: Users,
    to: '/users',
    roles: [ROLES.SUPER_ADMIN],
    children: [{ key: 'user-list', i18nKey: 'userList', icon: ListChecks, to: '/users' }],
  },
   {
    key: 'masters',
    i18nKey: 'masterManagement',
    icon: Database,
    to: '/master',
    roles: [ROLES.SUPER_ADMIN],
  },
  {
    key: 'modules',
    i18nKey: 'moduleManagement',
    icon: Boxes,
    to: '/modules',
    roles: [ROLES.SUPER_ADMIN],
    children: [{ key: 'request-modules', i18nKey: 'requestModules', icon: FilePlus2, to: '/modules' }],
  },
  {
    key: 'projects',
    i18nKey: 'projectManagement',
    icon: FolderKanban,
    to: '/projects',
    children: [
      { key: 'project-list', i18nKey: 'projectList', icon: ClipboardList, to: '/projects' },
      { key: 'add-project', i18nKey: 'addProject', icon: FolderPlus, to: '/projects/new', roles: [ROLES.NODAL_OFFICER] },
      { key: 'drop-requests', i18nKey: 'dropRequests', icon: ListX, to: '/projects/drop-requests' },
    ],
  },
]

const visibleTo = (role) => (item) => !item.roles || item.roles.includes(role)

export const navForRole = (role) =>
  NAV_ITEMS.filter(visibleTo(role)).map((item) => (item.children ? { ...item, children: item.children.filter(visibleTo(role)) } : item))
