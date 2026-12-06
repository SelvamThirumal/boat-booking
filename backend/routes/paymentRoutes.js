const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');

router.post('/create-order', paymentController.createOrder);
router.post('/test-signature', paymentController.createTestSignature);
router.post('/verify', paymentController.verifyPayment);

module.exports = router;
