// Only values the code itself acts on. Lists people choose from (stages,
// sub-stages, criticality, quarters, roles, titles ...) are in the master
// tables: see models/masters.js and db/lookups.js.

// Keys of the workflow stages that have rules of their own. The names and the
// value stored on a project come from mmt_project_stage.
const STAGE_KEYS = Object.freeze({
  PLANNING: 'planning',
  IMPLEMENTATION: 'implementation',
  COMPLETION: 'completion',
})

const PROJECT_STATUS = Object.freeze({
  ACTIVE: 'Active',
  DROPPED: 'Dropped',
})

// Project IDs are this prefix and a number: CP1, CP2 ...
const PROJECT_CODE_PREFIX = 'CP'

const DROP_REQUEST_STATUS = Object.freeze({
  PENDING: 'Pending',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
})

// What may be uploaded, per kind of file
const FILE_CATEGORIES = Object.freeze({
  document: 'Project document',
  image: 'Site image',
  substage: 'Sub-stage document',
  completion_certificate: 'Completion certificate',
})

module.exports = {
  STAGE_KEYS,
  PROJECT_STATUS,
  PROJECT_CODE_PREFIX,
  DROP_REQUEST_STATUS,
  FILE_CATEGORIES,
}
