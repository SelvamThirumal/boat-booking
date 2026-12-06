const express = require('express');
const router = express.Router();
const { authLimiter } = require('../middleware/rateLimiter');
const { authenticateUser, authenticateAdmin } = require('../middleware/authMiddleware');
const authController = require('../controllers/authController');

router.post('/register', authLimiter, authController.registerUser);
router.post('/login', authLimiter, authController.loginUser);
router.post('/admin/login', authLimiter, authController.loginAdmin);
router.get('/me', authenticateUser, authController.getCurrentUser);
router.get('/admin/me', authenticateAdmin, authController.getCurrentAdmin);

module.exports = router;
