const express = require('express');
const router = express.Router();
const { trackClick, generateLink, getMyLinks } = require('../controllers/affiliate.controller');
const { protect } = require('../middlewares/auth.middleware');

// GET /api/affiliate/track/:code — Track a click and redirect to product
router.get('/track/:code', trackClick);

// POST /api/affiliate/generate — Generate a new affiliate link
router.post('/generate', protect, generateLink);

// GET /api/affiliate/my-links — Get all affiliate links for current user
router.get('/my-links', protect, getMyLinks);

module.exports = router;
