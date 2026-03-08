const User = require('../models/User');

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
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
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Toggle helper mode
// @route   PUT /api/users/helper-mode
// @access  Private
const toggleHelperMode = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      user.isHelperMode = !user.isHelperMode;
      await user.save();

      res.json({ isHelperMode: user.isHelperMode });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user stats
// @route   GET /api/users/stats
// @access  Private
const getStats = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      res.json({
        stats: user.stats,
        badges: user.badges
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  updateProfile,
  toggleHelperMode,
  getStats
};
