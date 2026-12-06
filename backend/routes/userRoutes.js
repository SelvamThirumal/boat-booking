const express = require('express');
const router = express.Router();
const { authenticateUser } = require('../middleware/authMiddleware');
const { uploadImage, withFolder } = require('../middleware/uploadMiddleware');
const userController = require('../controllers/userController');

router.use(authenticateUser);
router.get('/profile', userController.getProfile);
router.put('/profile', withFolder('avatars'), uploadImage.single('avatar'), userController.updateProfile);
router.put('/password', userController.changePassword);
router.get('/bookings', userController.getMyBookings);

module.exports = router;
