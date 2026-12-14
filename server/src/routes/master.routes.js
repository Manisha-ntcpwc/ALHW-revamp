const { Router } = require('express')
const masters = require('../controllers/master.controller')

// Mounted behind requireAuth
const router = Router()
router.get('/', masters.listMasters)

module.exports = router
