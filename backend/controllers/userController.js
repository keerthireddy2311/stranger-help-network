const User = require('../models/User');

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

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
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    console.error('Update profile error:', error.message);
    res.status(500).json({ message: 'Server error updating profile' });
  }
};

// @desc    Toggle helper mode
// @route   PUT /api/users/helper-mode
// @access  Private
const toggleHelperMode = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.isHelperMode = !user.isHelperMode;
    await user.save();

    res.json({ isHelperMode: user.isHelperMode });
  } catch (error) {
    console.error('Toggle helper mode error:', error.message);
    res.status(500).json({ message: 'Server error toggling helper mode' });
  }
};

// @desc    Get user stats
// @route   GET /api/users/stats
// @access  Private
const getStats = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      stats: user.stats,
      badges: user.badges
    });
  } catch (error) {
    console.error('Get stats error:', error.message);
    res.status(500).json({ message: 'Server error fetching stats' });
  }
};

module.exports = {
  updateProfile,
  toggleHelperMode,
  getStats
};
