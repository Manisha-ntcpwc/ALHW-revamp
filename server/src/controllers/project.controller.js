const { Project, DropRequest, User } = require('../models')
const { PROJECT_STATUS, DROP_REQUEST_STATUS } = require('../constants/projects')
const { ROLES } = require('../constants/roles')
const { badRequest, conflict, notFound } = require('../utils/httpError')
const { pick, parseId, requireString } = require('../utils/validate')

const EDITABLE = [
  'name',
  'cost',
  'stage',
  'criticality',
  'location',
  'physicalProgress',
  'financialProgress',
  'targetCompletionDate',
  'remarks',
]

const userSummary = { model: User, attributes: ['id', 'loginId', 'userName', 'role'] }

const pendingRequest = {
  model: DropRequest,
  as: 'dropRequests',
  where: { status: DROP_REQUEST_STATUS.PENDING },
  required: false,
  attributes: ['id', 'status', 'createdAt', 'requestedBy'],
}

async function findProject(id) {
  const project = await Project.findByPk(parseId(id, 'project id'), {
    include: [pendingRequest, { ...userSummary, as: 'editor' }],
  })
  if (!project) throw notFound('Project not found')
  return project
}

function toResponse(project) {
  const { dropRequests = [], ...rest } = project.get({ plain: true })
  return { ...rest, pendingDropRequest: dropRequests[0] ?? null }
}

function normaliseNumbers(changes) {
  for (const key of ['cost', 'physicalProgress', 'financialProgress']) {
    if (changes[key] === '' || changes[key] === null) {
      changes[key] = key === 'cost' ? undefined : null
    } else if (changes[key] !== undefined) {
      const n = Number(changes[key])
      if (!Number.isFinite(n)) throw badRequest(`${key} must be a number`)
      changes[key] = key === 'cost' ? n : Math.round(n)
    }
  }
  if (changes.targetCompletionDate === '') changes.targetCompletionDate = null
  return changes
}

exports.listProjects = async (req, res) => {
  const projects = await Project.findAll({
    include: [pendingRequest],
    order: [['id', 'ASC']],
  })
  res.json(projects.map(toResponse))
}

exports.getProject = async (req, res) => {
  res.json(toResponse(await findProject(req.params.id)))
}

exports.updateProject = async (req, res) => {
  const project = await findProject(req.params.id)
  if (project.status === PROJECT_STATUS.DROPPED) throw conflict('A dropped project cannot be edited')

  const changes = normaliseNumbers(pick(req.body, EDITABLE))
  if (changes.name !== undefined) requireString(changes.name, 'Project name')

  await project.update({ ...changes, updatedBy: req.user.id })
  res.json(toResponse(await findProject(project.id)))
}

// ── Drop requests ─────────────────────────────────────────────

const requestIncludes = [
  { model: Project, as: 'project', attributes: ['id', 'projectCode', 'name', 'cost', 'stage', 'status'] },
  { ...userSummary, as: 'requester' },
  { ...userSummary, as: 'decider' },
]

exports.createDropRequest = async (req, res) => {
  const project = await findProject(req.params.id)
  if (project.status === PROJECT_STATUS.DROPPED) throw conflict('This project has already been dropped')
  if (project.dropRequests?.length) throw conflict('A drop request for this project is already awaiting a decision')

  const reason = requireString(req.body?.reason, 'Reason')
  const request = await DropRequest.create({ projectId: project.id, requestedBy: req.user.id, reason })
  res.status(201).json(await DropRequest.findByPk(request.id, { include: requestIncludes }))
}

// Nodal Officers see the requests they raised; Admins see all
exports.listDropRequests = async (req, res) => {
  const where = {}
  if (req.user.role === ROLES.NODAL_OFFICER) where.requestedBy = req.user.id
  if (req.query.status && Object.values(DROP_REQUEST_STATUS).includes(req.query.status)) {
    where.status = req.query.status
  }
  const projectId = req.query.projectId ? parseId(req.query.projectId, 'project id') : null
  if (projectId) where.projectId = projectId

  const requests = await DropRequest.findAll({ where, include: requestIncludes, order: [['createdAt', 'DESC']] })
  res.json(requests)
}

exports.decideDropRequest = async (req, res) => {
  const { decision, remarks } = req.body ?? {}
  if (decision !== 'approve' && decision !== 'reject') throw badRequest('decision must be "approve" or "reject"')
  const trimmedRemarks = typeof remarks === 'string' ? remarks.trim() : ''
  if (decision === 'reject' && !trimmedRemarks) throw badRequest('Give a reason for rejecting the request')

  const request = await DropRequest.findByPk(parseId(req.params.requestId, 'request id'))
  if (!request) throw notFound('Drop request not found')

  await DropRequest.sequelize.transaction(async (transaction) => {
    // Only a still-pending request changes, so two Admins deciding at the
    // same moment cannot both succeed
    const [changed] = await DropRequest.update(
      {
        status: decision === 'approve' ? DROP_REQUEST_STATUS.APPROVED : DROP_REQUEST_STATUS.REJECTED,
        decidedBy: req.user.id,
        decidedAt: new Date(),
        decisionRemarks: trimmedRemarks || null,
      },
      { where: { id: request.id, status: DROP_REQUEST_STATUS.PENDING }, transaction }
    )
    if (changed === 0) throw conflict('This request has already been decided')
    if (decision === 'approve') {
      await Project.update(
        { status: PROJECT_STATUS.DROPPED, updatedBy: req.user.id },
        { where: { id: request.projectId }, transaction }
      )
    }
  })

  res.json(await DropRequest.findByPk(request.id, { include: requestIncludes }))
}
