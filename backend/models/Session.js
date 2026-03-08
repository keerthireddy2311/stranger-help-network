const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({
  helpRequest: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'HelpRequest',
    required: true
  },
  requester: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  helper: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  messages: [{
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    senderType: {
      type: String,
      enum: ['requester', 'helper'],
      required: true
    },
    text: {
      type: String,
      required: true,
      maxlength: 1000
    },
    timestamp: {
      type: Date,
      default: Date.now
    }
  }],
  startTime: {
    type: Date,
    default: Date.now
  },
  endTime: Date,
  expiresAt: {
    type: Date,
    default: () => new Date(Date.now() + 15 * 60 * 1000) // 15 minutes
  },
  status: {
    type: String,
    enum: ['active', 'completed', 'expired', 'panic-exited'],
    default: 'active'
  },
  gratitudeSent: {
    type: Boolean,
    default: false
  },
  rating: {
    helpfulness: Number,
    communication: Number,
    overall: Number
  }
}, {
  timestamps: true
});

sessionSchema.index({ status: 1, expiresAt: 1 });

// Method to check if session is expired
sessionSchema.methods.isExpired = function() {
  return this.expiresAt < new Date() && this.status === 'active';
};

// Method to add message
sessionSchema.methods.addMessage = function(senderId, senderType, text) {
  this.messages.push({
    sender: senderId,
    senderType: senderType,
    text: text
  });
  return this.save();
};

module.exports = mongoose.model('Session', sessionSchema);
