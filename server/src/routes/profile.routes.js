const { Router } = require('express')
const profile = require('../controllers/profile.controller')

// Mounted behind requireAuth: every role manages its own profile
const router = Router()

router.get('/', profile.getProfile)
router.patch('/', profile.updateProfile)
router.post('/password', profile.changePassword)

module.exports = router
