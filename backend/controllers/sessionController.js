const Session = require('../models/Session');
const HelpRequest = require('../models/HelpRequest');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const { badRequest } = require('../utils/AppError');
const { findDocumentOrFail, updateUserStats } = require('../utils/helpers');

// @desc    Create new session
// @route   POST /api/sessions
// @access  Private
const createSession = asyncHandler(async (req, res) => {
  const { helpRequestId } = req.body;

  const helpRequest = await findDocumentOrFail(HelpRequest, helpRequestId, 'Help request');

  if (helpRequest.status !== 'accepted') {
    badRequest('Help request must be accepted first');
  }

  const session = await Session.create({
    helpRequest: helpRequestId,
    requester: helpRequest.requester,
    helper: helpRequest.helper
  });

  helpRequest.status = 'in-progress';
  await helpRequest.save();

  const populatedSession = await Session.findById(session._id)
    .populate('requester', 'alias')
    .populate('helper', 'alias')
    .populate('helpRequest');

  res.status(201).json(populatedSession);
});

// @desc    Get active session
// @route   GET /api/sessions/active
// @access  Private
const getActiveSession = asyncHandler(async (req, res) => {
  const session = await Session.findOne({
    $or: [
      { requester: req.user._id },
      { helper: req.user._id }
    ],
    status: 'active'
  })
  .populate('requester', 'alias')
  .populate('helper', 'alias')
  .populate('helpRequest');

  res.json(session);
});

// @desc    Add message to session
// @route   POST /api/sessions/:id/messages
// @access  Private
const addMessage = asyncHandler(async (req, res) => {
  const { text } = req.body;
  const session = await findDocumentOrFail(Session, req.params.id, 'Session');

  const senderType = session.requester.toString() === req.user._id.toString() 
    ? 'requester' 
    : 'helper';

  await session.addMessage(req.user._id, senderType, text);

  const updatedSession = await Session.findById(session._id)
    .populate('requester', 'alias')
    .populate('helper', 'alias');

  res.json(updatedSession);
});

// @desc    Complete session
// @route   PUT /api/sessions/:id/complete
// @access  Private
const completeSession = asyncHandler(async (req, res) => {
  const { gratitude, rating } = req.body;
  const session = await findDocumentOrFail(Session, req.params.id, 'Session');

  session.status = 'completed';
  session.endTime = Date.now();

  if (gratitude && session.requester.toString() === req.user._id.toString()) {
    session.gratitudeSent = true;
    await updateUserStats(User, session.helper, 'gratitudeReceived');
  }

  if (rating) {
    session.rating = rating;
  }

  await session.save();

  // Complete the help request
  const helpRequest = await HelpRequest.findById(session.helpRequest);
  if (helpRequest) {
    helpRequest.status = 'completed';
    helpRequest.completedAt = Date.now();
    await helpRequest.save();
  }

  res.json(session);
});

// @desc    Panic exit session
// @route   PUT /api/sessions/:id/panic-exit
// @access  Private
const panicExit = asyncHandler(async (req, res) => {
  const session = await findDocumentOrFail(Session, req.params.id, 'Session');

  session.status = 'panic-exited';
  session.endTime = Date.now();
  await session.save();

  res.json({ message: 'Session ended safely' });
});

module.exports = {
  createSession,
  getActiveSession,
  addMessage,
  completeSession,
  panicExit
};
