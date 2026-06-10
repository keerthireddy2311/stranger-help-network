const HelpRequest = require('../models/HelpRequest');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const { badRequest } = require('../utils/AppError');
const { findDocumentOrFail, checkOwnership, updateUserStats } = require('../utils/helpers');

// @desc    Create help request
// @route   POST /api/help-requests
// @access  Private
const createHelpRequest = asyncHandler(async (req, res) => {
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
});

// @desc    Get all open help requests
// @route   GET /api/help-requests
// @access  Private
const getHelpRequests = asyncHandler(async (req, res) => {
  const { category, type, urgent, nearby } = req.query;
  
  let query = { status: 'open' };

  if (category) query.category = category;
  if (type) query.type = type;
  if (urgent !== undefined) query.urgent = urgent === 'true';

  let helpRequests;

  if (nearby && req.user.location && req.user.location.coordinates) {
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
});

// @desc    Get single help request
// @route   GET /api/help-requests/:id
// @access  Private
const getHelpRequest = asyncHandler(async (req, res) => {
  const helpRequest = await HelpRequest.findById(req.params.id)
    .populate('requester', 'alias stats')
    .populate('helper', 'alias stats');

  if (!helpRequest) {
    const { notFound } = require('../utils/AppError');
    notFound('Help request');
  }

  res.json(helpRequest);
});


// @desc    Accept help request
// @route   PUT /api/help-requests/:id/accept
// @access  Private
const acceptHelpRequest = asyncHandler(async (req, res) => {
  const helpRequest = await findDocumentOrFail(HelpRequest, req.params.id, 'Help request');

  if (helpRequest.status !== 'open') {
    badRequest('Help request is not available');
  }

  if (helpRequest.requester.toString() === req.user._id.toString()) {
    badRequest('You cannot accept your own request');
  }

  helpRequest.helper = req.user._id;
  helpRequest.status = 'accepted';
  helpRequest.acceptedAt = Date.now();

  await helpRequest.save();

  const updatedRequest = await HelpRequest.findById(helpRequest._id)
    .populate('requester', 'alias stats')
    .populate('helper', 'alias stats');

  res.json(updatedRequest);
});

// @desc    Complete help request
// @route   PUT /api/help-requests/:id/complete
// @access  Private
const completeHelpRequest = asyncHandler(async (req, res) => {
  const helpRequest = await findDocumentOrFail(HelpRequest, req.params.id, 'Help request');

  checkOwnership(helpRequest.helper, req.user._id);

  helpRequest.status = 'completed';
  helpRequest.completedAt = Date.now();
  await helpRequest.save();

  // Update helper stats
  await updateUserStats(User, req.user._id, 'helpsGiven');

  // Update requester stats
  const requester = await User.findById(helpRequest.requester);
  requester.stats.helpsReceived += 1;
  await requester.save();

  res.json(helpRequest);
});

// @desc    Cancel help request
// @route   DELETE /api/help-requests/:id
// @access  Private
const cancelHelpRequest = asyncHandler(async (req, res) => {
  const helpRequest = await findDocumentOrFail(HelpRequest, req.params.id, 'Help request');

  checkOwnership(helpRequest.requester, req.user._id);

  helpRequest.status = 'cancelled';
  await helpRequest.save();

  res.json({ message: 'Help request cancelled' });
});

module.exports = {
  createHelpRequest,
  getHelpRequests,
  getHelpRequest,
  acceptHelpRequest,
  completeHelpRequest,
  cancelHelpRequest
};
