const { Project, DropRequest, User } = require('../models')
const { PROJECT_STATUS, DROP_REQUEST_STATUS } = require('../constants/projects')
const { conflict, notFound } = require('../utils/httpError')
const { parseId } = require('../utils/validate')

const userSummary = { model: User, attributes: ['id', 'userName', 'email', 'role'] }

const pendingRequest = {
  model: DropRequest,
  as: 'dropRequests',
  where: { status: DROP_REQUEST_STATUS.PENDING },
  required: false,
  attributes: ['id', 'status', 'createdAt', 'requestedBy'],
}

// A project with its pending drop request and last editor; 404 when missing
async function findProject(id, options = {}) {
  const project = await Project.findByPk(parseId(id, 'project id'), {
    include: [pendingRequest, { ...userSummary, as: 'editor' }],
    ...options,
  })
  if (!project) throw notFound('Project not found')
  return project
}

// A project that may still be changed: a dropped one is read-only
async function findEditableProject(id, options) {
  const project = await findProject(id, options)
  if (project.status === PROJECT_STATUS.DROPPED) throw conflict('A dropped project cannot be edited')
  return project
}

function toResponse(project) {
  const { dropRequests = [], ...rest } = project.get({ plain: true })
  return { ...rest, pendingDropRequest: dropRequests[0] ?? null }
}

// What a file needs loaded for fileToResponse
const fileIncludes = [
  { association: 'user', attributes: ['id', 'userName'] },
  { association: 'master', attributes: ['key'] },
]

// A file as the API gives it: its sub-stage by key, not by id
function fileToResponse(file) {
  const { master, substageId, ...rest } = file.get({ plain: true })
  return { ...rest, substage: master?.key ?? null }
}

module.exports = { fileIncludes, fileToResponse, userSummary, pendingRequest, findProject, findEditableProject, toResponse }
