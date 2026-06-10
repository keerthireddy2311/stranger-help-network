const Session = require('../models/Session');
const HelpRequest = require('../models/HelpRequest');
const User = require('../models/User');

// @desc    Create new session
// @route   POST /api/sessions
// @access  Private
const createSession = async (req, res) => {
  try {
    const { helpRequestId } = req.body;

    if (!helpRequestId) {
      return res.status(400).json({ message: 'helpRequestId is required' });
    }

    const helpRequest = await HelpRequest.findById(helpRequestId);

    if (!helpRequest) {
      return res.status(404).json({ message: 'Help request not found' });
    }

    if (helpRequest.status !== 'accepted') {
      return res.status(400).json({ message: 'Help request must be accepted first' });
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
  } catch (error) {
    console.error('Create session error:', error.message);
    res.status(500).json({ message: 'Server error creating session' });
  }
};

// @desc    Get active session
// @route   GET /api/sessions/active
// @access  Private
const getActiveSession = async (req, res) => {
  try {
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

    res.json(session || null);
  } catch (error) {
    console.error('Get active session error:', error.message);
    res.status(500).json({ message: 'Server error fetching active session' });
  }
};

// @desc    Add message to session
// @route   POST /api/sessions/:id/messages
// @access  Private
const addMessage = async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ message: 'Message text is required' });
    }

    const session = await Session.findById(req.params.id);

    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    if (session.status !== 'active') {
      return res.status(400).json({ message: 'Cannot send messages to an inactive session' });
    }

    const senderType = session.requester.toString() === req.user._id.toString() 
      ? 'requester' 
      : 'helper';

    await session.addMessage(req.user._id, senderType, text);

    const updatedSession = await Session.findById(session._id)
      .populate('requester', 'alias')
      .populate('helper', 'alias');

    res.json(updatedSession);
  } catch (error) {
    console.error('Add message error:', error.message);
    res.status(500).json({ message: 'Server error sending message' });
  }
};

// @desc    Complete session
// @route   PUT /api/sessions/:id/complete
// @access  Private
const completeSession = async (req, res) => {
  try {
    const { gratitude, rating } = req.body;
    const session = await Session.findById(req.params.id);

    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    if (session.status !== 'active') {
      return res.status(400).json({ message: 'Session is not active' });
    }

    session.status = 'completed';
    session.endTime = Date.now();

    if (gratitude && session.requester.toString() === req.user._id.toString()) {
      session.gratitudeSent = true;
      
      // Update helper gratitude stats
      const helper = await User.findById(session.helper);
      if (helper) {
        helper.stats.gratitudeReceived += 1;
        helper.calculateTrustLevel();
        await helper.save();
      }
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
  } catch (error) {
    console.error('Complete session error:', error.message);
    res.status(500).json({ message: 'Server error completing session' });
  }
};

// @desc    Panic exit session
// @route   PUT /api/sessions/:id/panic-exit
// @access  Private
const panicExit = async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);

    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    if (session.status !== 'active') {
      return res.status(400).json({ message: 'Session is not active' });
    }

    session.status = 'panic-exited';
    session.endTime = Date.now();
    await session.save();

    // Also update help request status
    const helpRequest = await HelpRequest.findById(session.helpRequest);
    if (helpRequest) {
      helpRequest.status = 'cancelled';
      await helpRequest.save();
    }

    res.json({ message: 'Session ended safely' });
  } catch (error) {
    console.error('Panic exit error:', error.message);
    res.status(500).json({ message: 'Server error during panic exit' });
  }
};

module.exports = {
  createSession,
  getActiveSession,
  addMessage,
  completeSession,
  panicExit
};
