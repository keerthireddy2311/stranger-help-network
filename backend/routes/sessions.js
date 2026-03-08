const express = require('express');
const router = express.Router();
const {
  createSession,
  getActiveSession,
  addMessage,
  completeSession,
  panicExit
} = require('../controllers/sessionController');
const { protect } = require('../middleware/auth');

router.post('/', protect, createSession);
router.get('/active', protect, getActiveSession);
router.post('/:id/messages', protect, addMessage);
router.put('/:id/complete', protect, completeSession);
router.put('/:id/panic-exit', protect, panicExit);

module.exports = router;
