const PROJECT_STAGES = Object.freeze([
  'Under Detailed Study',
  'Under Tendering',
  'Under Implementation',
  'Project Completed',
])

const CRITICALITY_LEVELS = Object.freeze(['High Critical', 'Medium Critical', 'Low Critical', 'Not Available', 'Project Completed'])

const PROJECT_STATUS = Object.freeze({
  ACTIVE: 'Active',
  DROPPED: 'Dropped',
})

const DROP_REQUEST_STATUS = Object.freeze({
  PENDING: 'Pending',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
})

module.exports = { PROJECT_STAGES, CRITICALITY_LEVELS, PROJECT_STATUS, DROP_REQUEST_STATUS }
