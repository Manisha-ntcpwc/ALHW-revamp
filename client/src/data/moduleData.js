export const moduleGroups = [
  {
    group: 'User Management',
    items: [
      { key: 'user-list',         label: 'User List',          enabled: true  },
      { key: 'role-auth',         label: 'Role Authorization', enabled: false },
      { key: 'assign-projects',   label: 'Assign Projects',    enabled: false },
      { key: 'user-activity',     label: 'User Activity',      enabled: false },
    ],
  },
  {
    group: 'Master Management',
    items: [
      { key: 'master-mgmt', label: 'Master Management', enabled: false },
    ],
  },
  {
    group: 'Alerts & Notifications',
    items: [
      { key: 'set-alerts',      label: 'Set Alerts',       enabled: false },
      { key: 'escalation',      label: 'Escalation Matrix', enabled: false },
    ],
  },
  {
    group: 'Project Management',
    items: [
      { key: 'submit-concept',  label: 'Submit Concept',      enabled: false },
      { key: 'project-list',    label: 'Project List',         enabled: true  },
      { key: 'view-concepts',   label: 'View Concepts',        enabled: false },
      { key: 'drop-requests',   label: 'View Drop Requests',   enabled: false },
    ],
  },
  {
    group: 'Reports',
    items: [
      { key: 'project-reports',   label: 'Project Reports',          enabled: false },
      { key: 'delayed-reports',   label: 'Delayed Project Reports',   enabled: false },
      { key: 'completed-reports', label: 'Completed Project Reports', enabled: false },
      { key: 'ia-reports',        label: 'IA Reports',                enabled: false },
      { key: 'theme-reports',     label: 'Theme Reports',             enabled: false },
      { key: 'statewise',         label: 'Statewise Reports',         enabled: false },
      { key: 'audit-report',      label: 'Audit Report',              enabled: false },
      { key: 'audit-project',     label: 'Audit Project Report',      enabled: false },
    ],
  },
  {
    group: 'ALHW GIS',
    items: [
      { key: 'alhw-gis', label: 'ALHW GIS', enabled: false },
    ],
  },
]
