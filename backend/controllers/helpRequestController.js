const HelpRequest = require('../models/HelpRequest');
const User = require('../models/User');

// @desc    Create help request
// @route   POST /api/help-requests
// @access  Private
const VALID_CATEGORIES = ['directions', 'forms', 'translation', 'academic', 'emotional', 'digital'];
const VALID_TYPES = ['online', 'in-person'];

const createHelpRequest = async (req, res) => {
  try {
    const { category, title, description, type, location, estimatedTime, urgent } = req.body;

    if (!category || !title || !description || !type) {
      return res.status(400).json({ message: 'Please provide category, title, description, and type' });
    }

    if (typeof title !== 'string' || typeof description !== 'string') {
      return res.status(400).json({ message: 'Invalid input types' });
    }

    if (!VALID_CATEGORIES.includes(category)) {
      return res.status(400).json({ message: 'Invalid category' });
    }

    if (!VALID_TYPES.includes(type)) {
      return res.status(400).json({ message: 'Invalid type' });
    }

    if (title.length > 100) {
      return res.status(400).json({ message: 'Title cannot exceed 100 characters' });
    }

    if (description.length > 500) {
      return res.status(400).json({ message: 'Description cannot exceed 500 characters' });
    }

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
    res.status(500).json({ message: error.message });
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
    res.status(500).json({ message: error.message });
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
    res.status(500).json({ message: error.message });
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
    res.status(500).json({ message: error.message });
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

    if (helpRequest.helper.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    helpRequest.status = 'completed';
    helpRequest.completedAt = Date.now();

    await helpRequest.save();

    // Update helper stats
    const helper = await User.findById(req.user._id);
    helper.stats.helpsGiven += 1;
    helper.calculateTrustLevel();
    await helper.save();

    // Update requester stats
    const requester = await User.findById(helpRequest.requester);
    requester.stats.helpsReceived += 1;
    await requester.save();

    res.json(helpRequest);
  } catch (error) {
    res.status(500).json({ message: error.message });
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

    helpRequest.status = 'cancelled';
    await helpRequest.save();

    res.json({ message: 'Help request cancelled' });
  } catch (error) {
    res.status(500).json({ message: error.message });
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
