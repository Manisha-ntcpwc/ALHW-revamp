const { Router } = require('express')
const users = require('../controllers/user.controller')
const { requireRole } = require('../middleware/auth')
const { ROLES } = require('../constants/roles')

// Mounted behind requireAuth. User management is for the Super Admin only.
const router = Router()
router.use(requireRole(ROLES.SUPER_ADMIN))

router.get('/', users.listUsers)
router.post('/', users.createUser)
router.put('/:id', users.updateUser)
router.patch('/:id/status', users.setUserStatus)
router.post('/:id/reset-link', users.sendResetLink)

module.exports = router
