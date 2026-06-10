const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
const connectDB = require('./config/db');

// Load env vars
dotenv.config();

// Fail fast if JWT_SECRET is missing or still the insecure placeholder
const INSECURE_SECRETS = ['super-secret-key', 'your-super-secret-jwt-key-change-this-in-production', ''];
if (!process.env.JWT_SECRET || INSECURE_SECRETS.includes(process.env.JWT_SECRET)) {
  console.error('FATAL: JWT_SECRET is missing or insecure. Set a strong random value in your .env file.');
  process.exit(1);
}

// Connect to database
connectDB();

const app = express();

// Security middleware
app.use(helmet());

// Sanitize request data against NoSQL injection
app.use(mongoSanitize());

// CORS
app.use(cors({
  origin: [process.env.CLIENT_URL || 'http://localhost:3000', 'http://localhost:3001'],
  credentials: true
}));

// Body parser with size limits
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// Compression
app.use(compression());

// Logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Rate limiting
const limiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api', limiter);

// Stricter rate limit on auth endpoints to mitigate brute-force attacks
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 15,
  message: { message: 'Too many attempts, please try again later' }
});
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/help-requests', require('./routes/helpRequests'));
app.use('/api/sessions', require('./routes/sessions'));
app.use('/api/users', require('./routes/users'));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// Error handler — never leak stack traces to the client
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.statusCode || 500).json({
    message: process.env.NODE_ENV === 'production' ? 'Server Error' : err.message
  });
});

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});

// Socket.io for real-time chat
const io = require('socket.io')(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true
  }
});

// Socket.io authentication middleware
const jwt = require('jsonwebtoken');
const User = require('./models/User');
const Session = require('./models/Session');

io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token;
    if (!token) {
      return next(new Error('Authentication required'));
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return next(new Error('User not found'));
    }
    socket.userId = user._id.toString();
    next();
  } catch (err) {
    next(new Error('Authentication failed'));
  }
});

// Socket.io connection
io.on('connection', (socket) => {
  console.log('Authenticated client connected');

  // Join session room — verify user is a participant
  socket.on('join-session', async (sessionId) => {
    try {
      const session = await Session.findById(sessionId);
      if (!session) return;
      const isParticipant =
        session.requester.toString() === socket.userId ||
        session.helper.toString() === socket.userId;
      if (!isParticipant) return;
      socket.join(sessionId);
    } catch (err) {
      console.error('join-session error:', err.message);
    }
  });

  // Handle messages — only relay if sender is authenticated
  socket.on('send-message', (data) => {
    if (data && data.sessionId && data.message) {
      io.to(data.sessionId).emit('receive-message', data.message);
    }
  });

  // Leave session
  socket.on('leave-session', (sessionId) => {
    socket.leave(sessionId);
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected');
  });
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.log(`Error: ${err.message}`);
  server.close(() => process.exit(1));
});

module.exports = app;
