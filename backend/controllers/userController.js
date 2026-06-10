const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const { findDocumentOrFail } = require('../utils/helpers');

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
const updateProfile = asyncHandler(async (req, res) => {
  const user = await findDocumentOrFail(User, req.user._id, 'User');

  user.username = req.body.username || user.username;
  user.preferences = req.body.preferences || user.preferences;
  user.location = req.body.location || user.location;

  const updatedUser = await user.save();

  res.json({
    _id: updatedUser._id,
    username: updatedUser.username,
    email: updatedUser.email,
    alias: updatedUser.alias,
    stats: updatedUser.stats,
    preferences: updatedUser.preferences,
    location: updatedUser.location
  });
});

// @desc    Toggle helper mode
// @route   PUT /api/users/helper-mode
// @access  Private
const toggleHelperMode = asyncHandler(async (req, res) => {
  const user = await findDocumentOrFail(User, req.user._id, 'User');

  user.isHelperMode = !user.isHelperMode;
  await user.save();

  res.json({ isHelperMode: user.isHelperMode });
});

// @desc    Get user stats
// @route   GET /api/users/stats
// @access  Private
const getStats = asyncHandler(async (req, res) => {
  const user = await findDocumentOrFail(User, req.user._id, 'User');

  res.json({
    stats: user.stats,
    badges: user.badges
  });
});

module.exports = {
  updateProfile,
  toggleHelperMode,
  getStats
};
