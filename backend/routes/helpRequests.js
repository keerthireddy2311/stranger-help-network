const express = require('express');
const router = express.Router();
const {
  createHelpRequest,
  getHelpRequests,
  getHelpRequest,
  acceptHelpRequest,
  completeHelpRequest,
  cancelHelpRequest
} = require('../controllers/helpRequestController');
const { protect } = require('../middleware/auth');

router.route('/')
  .get(protect, getHelpRequests)
  .post(protect, createHelpRequest);

router.route('/:id')
  .get(protect, getHelpRequest)
  .delete(protect, cancelHelpRequest);

router.put('/:id/accept', protect, acceptHelpRequest);
router.put('/:id/complete', protect, completeHelpRequest);

module.exports = router;
