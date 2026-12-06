const express = require('express');
const router = express.Router();
const { optionalUser, authenticateUser } = require('../middleware/authMiddleware');
const { bookingLimiter } = require('../middleware/rateLimiter');
const bookingController = require('../controllers/bookingController');

router.post('/', bookingLimiter, optionalUser, bookingController.createBooking);
router.get('/:bookingCode', bookingController.getBookingByCode);
router.get('/:bookingCode/invoice', bookingController.downloadInvoice);
router.post('/:bookingCode/cancel', authenticateUser, bookingController.cancelUserBooking);

module.exports = router;
