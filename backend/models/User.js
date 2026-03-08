const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: [true, 'Please provide a username'],
    unique: true,
    trim: true,
    minlength: [3, 'Username must be at least 3 characters'],
    maxlength: [30, 'Username cannot exceed 30 characters']
  },
  email: {
    type: String,
    required: [true, 'Please provide an email'],
    unique: true,
    lowercase: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email']
  },
  password: {
    type: String,
    required: [true, 'Please provide a password'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false
  },
  alias: {
    type: String,
    unique: true
  },
  stats: {
    helpsGiven: {
      type: Number,
      default: 0
    },
    helpsReceived: {
      type: Number,
      default: 0
    },
    gratitudeReceived: {
      type: Number,
      default: 0
    },
    gratitudeGiven: {
      type: Number,
      default: 0
    },
    trustLevel: {
      type: Number,
      default: 5,
      min: 0,
      max: 100
    }
  },
  preferences: {
    categories: [{
      type: String,
      enum: ['directions', 'forms', 'translation', 'academic', 'emotional', 'digital']
    }],
    maxDistance: {
      type: Number,
      default: 5000 // meters
    },
    availableFor: {
      online: { type: Boolean, default: true },
      inPerson: { type: Boolean, default: false }
    }
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number],
      default: [0, 0]
    },
    address: String
  },
  isHelperMode: {
    type: Boolean,
    default: false
  },
  isOnline: {
    type: Boolean,
    default: false
  },
  lastActive: {
    type: Date,
    default: Date.now
  },
  badges: [{
    type: String,
    enum: ['first-help', 'helpful-neighbor', 'trusted-helper', 'super-helper', 'community-hero']
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index for geospatial queries
userSchema.index({ location: '2dsphere' });

// Generate alias before saving
userSchema.pre('save', async function(next) {
  if (!this.alias) {
    this.alias = `Helper_${Math.floor(Math.random() * 9999)}`;
  }
  next();
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Method to compare password
userSchema.methods.comparePassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Method to calculate trust level
userSchema.methods.calculateTrustLevel = function() {
  const { helpsGiven, gratitudeReceived } = this.stats;
  let trustLevel = 5; // Base level
  
  trustLevel += helpsGiven * 2;
  trustLevel += gratitudeReceived * 3;
  
  this.stats.trustLevel = Math.min(Math.max(trustLevel, 0), 100);
  return this.stats.trustLevel;
};

module.exports = mongoose.model('User', userSchema);
