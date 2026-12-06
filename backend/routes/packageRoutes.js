const express = require('express');
const router = express.Router();
const pkgController = require('../controllers/packageController');

router.get('/', pkgController.listPackages);
router.get('/:idOrSlug', pkgController.getPackage);

module.exports = router;
