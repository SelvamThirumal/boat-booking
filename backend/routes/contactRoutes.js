const express = require('express');
const router = express.Router();
const { chatLeadLimiter } = require('../middleware/rateLimiter');
const contactController = require('../controllers/contactController');

router.post('/chatbot-leads', chatLeadLimiter, contactController.submitChatbotLead);
router.post('/', contactController.submitContactMessage);

module.exports = router;
