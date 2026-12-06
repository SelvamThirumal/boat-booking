const express = require('express');
const router = express.Router();
const { optionalUser } = require('../middleware/authMiddleware');
const reviewController = require('../controllers/reviewController');

router.get('/', reviewController.listReviews);
router.post('/', optionalUser, reviewController.submitReview);

module.exports = router;
