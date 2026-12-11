const { Router } = require('express')
const projects = require('../controllers/project.controller')
const { requireRole } = require('../middleware/auth')
const { ROLES } = require('../constants/roles')

// Mounted behind requireAuth: every role can view and edit projects.
// Only a Nodal Officer raises a drop request; an Admin (or the Super Admin)
// decides it.
const router = Router()

router.get('/', projects.listProjects)
router.get('/drop-requests', projects.listDropRequests)
router.post(
  '/drop-requests/:requestId/decision',
  requireRole(ROLES.ADMIN, ROLES.SUPER_ADMIN),
  projects.decideDropRequest
)
router.get('/:id', projects.getProject)
router.put('/:id', projects.updateProject)
router.post('/:id/drop-requests', requireRole(ROLES.NODAL_OFFICER), projects.createDropRequest)

module.exports = router
