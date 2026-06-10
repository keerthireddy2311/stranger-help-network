const HelpRequest = require('../models/HelpRequest');
const User = require('../models/User');

// @desc    Create help request
// @route   POST /api/help-requests
// @access  Private
const createHelpRequest = async (req, res) => {
  try {
    const { category, title, description, type, location, estimatedTime, urgent } = req.body;

    const helpRequest = await HelpRequest.create({
      requester: req.user._id,
      category,
      title,
      description,
      type,
      location,
      estimatedTime,
      urgent
    });

    const populatedRequest = await HelpRequest.findById(helpRequest._id)
      .populate('requester', 'alias stats');

    res.status(201).json(populatedRequest);
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    console.error('Create help request error:', error.message);
    res.status(500).json({ message: 'Server error creating help request' });
  }
};

// @desc    Get all open help requests
// @route   GET /api/help-requests
// @access  Private
const getHelpRequests = async (req, res) => {
  try {
    const { category, type, urgent, nearby } = req.query;
    
    let query = { status: 'open' };

    if (category) query.category = category;
    if (type) query.type = type;
    if (urgent !== undefined) query.urgent = urgent === 'true';

    let helpRequests;

    if (nearby && req.user.location && req.user.location.coordinates) {
      // Get nearby requests
      helpRequests = await HelpRequest.find({
        ...query,
        location: {
          $near: {
            $geometry: req.user.location,
            $maxDistance: req.user.preferences.maxDistance || 5000
          }
        }
      })
      .populate('requester', 'alias stats')
      .sort({ urgent: -1, createdAt: -1 })
      .limit(50);
    } else {
      helpRequests = await HelpRequest.find(query)
        .populate('requester', 'alias stats')
        .sort({ urgent: -1, createdAt: -1 })
        .limit(50);
    }

    res.json(helpRequests);
  } catch (error) {
    console.error('Get help requests error:', error.message);
    res.status(500).json({ message: 'Server error fetching help requests' });
  }
};

// @desc    Get single help request
// @route   GET /api/help-requests/:id
// @access  Private
const getHelpRequest = async (req, res) => {
  try {
    const helpRequest = await HelpRequest.findById(req.params.id)
      .populate('requester', 'alias stats')
      .populate('helper', 'alias stats');

    if (!helpRequest) {
      return res.status(404).json({ message: 'Help request not found' });
    }

    res.json(helpRequest);
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid help request ID' });
    }
    console.error('Get help request error:', error.message);
    res.status(500).json({ message: 'Server error fetching help request' });
  }
};

// @desc    Accept help request
// @route   PUT /api/help-requests/:id/accept
// @access  Private
const acceptHelpRequest = async (req, res) => {
  try {
    const helpRequest = await HelpRequest.findById(req.params.id);

    if (!helpRequest) {
      return res.status(404).json({ message: 'Help request not found' });
    }

    if (helpRequest.status !== 'open') {
      return res.status(400).json({ message: 'Help request is not available' });
    }

    if (helpRequest.requester.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot accept your own request' });
    }

    helpRequest.helper = req.user._id;
    helpRequest.status = 'accepted';
    helpRequest.acceptedAt = Date.now();

    await helpRequest.save();

    const updatedRequest = await HelpRequest.findById(helpRequest._id)
      .populate('requester', 'alias stats')
      .populate('helper', 'alias stats');

    res.json(updatedRequest);
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid help request ID' });
    }
    console.error('Accept help request error:', error.message);
    res.status(500).json({ message: 'Server error accepting help request' });
  }
};

// @desc    Complete help request
// @route   PUT /api/help-requests/:id/complete
// @access  Private
const completeHelpRequest = async (req, res) => {
  try {
    const helpRequest = await HelpRequest.findById(req.params.id);

    if (!helpRequest) {
      return res.status(404).json({ message: 'Help request not found' });
    }

    if (!helpRequest.helper) {
      return res.status(400).json({ message: 'Help request has no assigned helper' });
    }

    if (helpRequest.helper.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    helpRequest.status = 'completed';
    helpRequest.completedAt = Date.now();

    await helpRequest.save();

    // Update helper stats
    const helper = await User.findById(req.user._id);
    if (helper) {
      helper.stats.helpsGiven += 1;
      helper.calculateTrustLevel();
      await helper.save();
    }

    // Update requester stats
    const requester = await User.findById(helpRequest.requester);
    if (requester) {
      requester.stats.helpsReceived += 1;
      await requester.save();
    }

    res.json(helpRequest);
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid help request ID' });
    }
    console.error('Complete help request error:', error.message);
    res.status(500).json({ message: 'Server error completing help request' });
  }
};

// @desc    Cancel help request
// @route   DELETE /api/help-requests/:id
// @access  Private
const cancelHelpRequest = async (req, res) => {
  try {
    const helpRequest = await HelpRequest.findById(req.params.id);

    if (!helpRequest) {
      return res.status(404).json({ message: 'Help request not found' });
    }

    if (helpRequest.requester.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (helpRequest.status === 'completed' || helpRequest.status === 'cancelled') {
      return res.status(400).json({ message: 'Cannot cancel a completed or already cancelled request' });
    }

    helpRequest.status = 'cancelled';
    await helpRequest.save();

    res.json({ message: 'Help request cancelled' });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid help request ID' });
    }
    console.error('Cancel help request error:', error.message);
    res.status(500).json({ message: 'Server error cancelling help request' });
  }
};

module.exports = {
  createHelpRequest,
  getHelpRequests,
  getHelpRequest,
  acceptHelpRequest,
  completeHelpRequest,
  cancelHelpRequest
};
