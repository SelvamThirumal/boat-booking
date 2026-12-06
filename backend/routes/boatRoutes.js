const express = require('express');
const router = express.Router();
const boatController = require('../controllers/boatController');

router.get('/', boatController.listBoats);
router.get('/:idOrSlug', boatController.getBoat);

module.exports = router;
