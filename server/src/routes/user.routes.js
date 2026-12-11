const { Router } = require('express')
const {
  listUsers,
  createUser,
  updateUser,
  setUserStatus,
} = require('../controllers/user.controller')

const router = Router()

router.get('/', listUsers)
router.post('/', createUser)
router.put('/:id', updateUser)
router.patch('/:id/status', setUserStatus)

module.exports = router
