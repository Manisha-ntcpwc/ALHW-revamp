// How a project's status reads and looks, the same on every page
export function projectStatus(project) {
  if (project.status === 'Dropped') return { label: 'Dropped', tone: 'danger' }
  if (project.pendingDropRequest) return { label: 'Drop Requested', tone: 'warning' }
  return { label: 'Active', tone: 'success' }
}

export const STAGE_TONES = {
  'Project Completed': 'success',
  'Under Implementation': 'info',
  'Under Tendering': 'warning',
  'Under Detailed Study': 'neutral',
}

export const CRITICALITY_TONES = {
  'Project Completed': 'success',
  'High Critical': 'danger',
  'Medium Critical': 'warning',
  'Low Critical': 'info',
  'Not Available': 'neutral',
}

export const DROP_REQUEST_TONES = { Pending: 'warning', Approved: 'danger', Rejected: 'neutral' }

export const PROJECT_STAGES = Object.keys(STAGE_TONES).reverse()
export const CRITICALITY_LEVELS = Object.keys(CRITICALITY_TONES)

export const formatCrore = (value) => (value === null || value === undefined ? '—' : `₹${Number(value).toFixed(2)}`)
