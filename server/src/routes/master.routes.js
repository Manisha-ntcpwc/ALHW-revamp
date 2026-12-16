const { Router } = require('express')
const masters = require('../controllers/master.controller')

// Mounted behind requireAuth
const router = Router()

// Master Management is for Super Admin only. If user.routes.js has a role
// helper (e.g. requireRole), use that here instead of this small guard.
const requireSuperAdmin = (req, res, next) =>
  req.user?.role === 'Super Admin' ? next() : res.status(403).json({ error: 'Not allowed' })

// The project form's choices (every signed-in user)
router.get('/', masters.listMasters)

// Master Management page (Super Admin)
router.get('/:type', requireSuperAdmin, masters.listOne)
router.post('/:type', requireSuperAdmin, masters.createOne)
router.put('/:type/:id', requireSuperAdmin, masters.updateOne)

module.exports = router