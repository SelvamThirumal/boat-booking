const express = require('express');
const router = express.Router();
const destController = require('../controllers/destinationController');

router.get('/', destController.listDestinations);
router.get('/:idOrSlug', destController.getDestination);

module.exports = router;
