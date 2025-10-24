const express = require('express');
const router = express.Router();
const { getUserProfile, updateUserProfile } = require('../controllers/profileController');
const { protect } = require('../middleware/auth');

// Routes for /api/profile/me
router.route('/me')
    .get(protect, getUserProfile)
    .put(protect, updateUserProfile);

module.exports = router;