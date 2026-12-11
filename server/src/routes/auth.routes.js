const { Router } = require('express')
const auth = require('../controllers/auth.controller')
const { requireAuth } = require('../middleware/auth')
const { loginLimiter, passwordResetLimiter, refreshLimiter } = require('../middleware/rateLimit')

const router = Router()

router.post('/login', loginLimiter, auth.login)
router.post('/refresh', refreshLimiter, auth.refresh)
router.post('/logout', auth.logout)
router.get('/me', requireAuth, auth.me)

router.post('/forgot-password', passwordResetLimiter, auth.forgotPassword)
router.post('/reset-password/check', passwordResetLimiter, auth.checkResetToken)
router.post('/reset-password', passwordResetLimiter, auth.resetPassword)

module.exports = router
