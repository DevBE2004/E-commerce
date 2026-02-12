const UserController = require('../controllers/user')
const router = require('express').Router()
const { verifyAccessToken, isAdmin } = require('../middlewares/verifyToken')

router.post('/login', UserController.login)
router.post('/register', UserController.register)
router.get('/current', verifyAccessToken, UserController.getCurrent)
router.post('/refreshtoken', UserController.refreshTokenAccessToken)
router.get('/logout', UserController.logout)
router.get('/forgot-password', UserController.forgotPassword)
router.put('/resetpassword/:token', UserController.resetPassword)
router.put('/updateuser', verifyAccessToken, UserController.updateUser)
router.put('/admin/:userid', [verifyAccessToken, isAdmin], UserController.updateUser)
router.put('/address', [verifyAccessToken], UserController.updateAddressUser)
router.put('/cart', [verifyAccessToken], UserController.updateCart)
router.delete('/deleteuser', [verifyAccessToken, isAdmin], UserController.deleteUser)
router.get('/', [verifyAccessToken, isAdmin], UserController.getUsers)

module.exports = router
