const express = require('express');
const router = express.Router();
const {
  updateProfile,
  toggleHelperMode,
  getStats
} = require('../controllers/userController');
const { protect } = require('../middleware/auth');

router.put('/profile', protect, updateProfile);
router.put('/helper-mode', protect, toggleHelperMode);
router.get('/stats', protect, getStats);

module.exports = router;
