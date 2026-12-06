const express = require('express');
const router = express.Router();
const blogController = require('../controllers/blogController');

router.get('/', blogController.listBlogs);
router.get('/:idOrSlug', blogController.getBlog);

module.exports = router;
