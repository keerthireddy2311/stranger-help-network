const User = require('../models/User');

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      if (req.body.username !== undefined) {
        if (typeof req.body.username !== 'string' || req.body.username.length < 3 || req.body.username.length > 30) {
          return res.status(400).json({ message: 'Username must be a string of 3-30 characters' });
        }
        user.username = req.body.username;
      }

      if (req.body.preferences !== undefined) {
        if (typeof req.body.preferences !== 'object' || req.body.preferences === null) {
          return res.status(400).json({ message: 'Preferences must be an object' });
        }
        const validCategories = ['directions', 'forms', 'translation', 'academic', 'emotional', 'digital'];
        if (req.body.preferences.categories) {
          if (!Array.isArray(req.body.preferences.categories) ||
              !req.body.preferences.categories.every(c => validCategories.includes(c))) {
            return res.status(400).json({ message: 'Invalid categories' });
          }
        }
        user.preferences = req.body.preferences;
      }

      if (req.body.location !== undefined) {
        user.location = req.body.location;
      }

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
