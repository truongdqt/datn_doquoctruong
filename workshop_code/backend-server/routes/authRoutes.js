const authControllers = require('../controllers/authControllers');
const adminAccountController = require('../controllers/adminAccountController');
const { authMiddleware } = require('../middlewares/authMiddleware');
const router = require('express').Router();

router.post('/admin-login', authControllers.admin_login);
router.get('/get-user', authMiddleware, authControllers.getUser);
router.post('/profile-image-upload', authMiddleware, authControllers.profile_image_upload);
router.post('/profile-info-add', authMiddleware, authControllers.profile_info_add);
router.post('/change-password', authMiddleware, authControllers.change_password);
router.get('/logout', authMiddleware, authControllers.logout);

// Quản lý tài khoản chủ/nhân viên trong dashboard
router.get('/admin/accounts', authMiddleware, adminAccountController.list_accounts);
router.post('/admin/accounts', authMiddleware, adminAccountController.create_account);
router.put('/admin/accounts/:accountId', authMiddleware, adminAccountController.update_account);
router.delete('/admin/accounts/:accountId', authMiddleware, adminAccountController.delete_account);

module.exports = router;
