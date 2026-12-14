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

// Rows of the sub-stage date tables, with their labels
const SUBSTAGES = Object.freeze({
  prefeasibility: 'Pre-feasibility Survey',
  dpr: 'DPR Preparation',
  tendering: 'Under Tendering',
  award: 'Award of Contract',
})

const QUARTERS = Object.freeze(['Q1', 'Q2', 'Q3', 'Q4'])

// What may be uploaded, per kind of file
const FILE_CATEGORIES = Object.freeze({
  document: 'Project document',
  image: 'Site image',
  substage: 'Sub-stage document',
  completion_certificate: 'Completion certificate',
})

module.exports = {
  PROJECT_STAGES,
  CRITICALITY_LEVELS,
  PROJECT_STATUS,
  DROP_REQUEST_STATUS,
  SUBSTAGES,
  QUARTERS,
  FILE_CATEGORIES,
}
