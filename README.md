# Stranger Help Network - Full Stack Application

A complete platform connecting strangers who need help with those willing to help, without money exchange and with complete privacy protection.

## 🌟 Features

### Core Features
- **Anonymous Help Requests**: Create and browse help requests without revealing personal information
- **Real-time Chat**: Socket.IO powered real-time messaging during help sessions
- **Trust System**: Build reputation through helping others and receiving gratitude
- **Helper Mode**: Toggle availability to help others
- **Category System**: 6 different help categories (Directions, Forms, Translation, Academic, Emotional Support, Digital Help)
- **Session Management**: 15-minute auto-expiring sessions with panic exit option
- **Geospatial Queries**: Find help requests near you (location-based)

### Security & Privacy
- JWT Authentication
- Password hashing with bcrypt
- No personal information shared between users
- Anonymous aliases for all users
- Session auto-expiry
- Rate limiting
- Helmet security headers

### Technical Features
- RESTful API with Express.js
- MongoDB with Mongoose ODM
- Real-time communication with Socket.IO
- React frontend with modern hooks
- Responsive glassmorphism UI design
- Geospatial indexing for location-based queries

## 📋 Prerequisites

- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

## 🚀 Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd stranger-help-network
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env file with your configuration
# Important: Change JWT_SECRET and MongoDB URI

# Start MongoDB (if not running)
# On macOS with Homebrew:
brew services start mongodb-community

# On Linux:
sudo systemctl start mongod

# On Windows:
# Start MongoDB from Services

# Seed the database with sample data
npm run seed

# Start the backend server
npm run dev
```

The backend server will start on `http://localhost:5000`

### 3. Frontend Setup

Open a new terminal:

```bash
cd frontend

# Install dependencies
npm install

# Start the development server
npm start
```

The frontend will start on `http://localhost:3000`

## 🗄️ Database Schema

### User Model
- username, email, password
- alias (anonymous identifier)
- helperMode (boolean)
- stats (helpsGiven, gratitudeReceived, trustLevel)
- location (geospatial coordinates)
- preferences (categories, maxDistance)

### HelpRequest Model
- requester, helper (User references)
- category, title, description
- type (online/in-person)
- location (geospatial)
- status (open, accepted, in-progress, completed)
- estimatedTime, urgent flag

### Session Model
- helpRequest reference
- requester, helper (User references)
- messages array (sender, text, timestamp)
- status (active, completed, cancelled, panic-exit)
- rating, feedback

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/update-profile` - Update profile
- `PUT /api/auth/toggle-helper-mode` - Toggle helper mode

### Help Requests
- `POST /api/requests` - Create help request
- `GET /api/requests` - Get all open requests (with filters)
- `GET /api/requests/:id` - Get single request
- `PUT /api/requests/:id/accept` - Accept a request
- `PUT /api/requests/:id/complete` - Complete a request
- `PUT /api/requests/:id/cancel` - Cancel a request
- `GET /api/requests/my/requests` - Get user's requests
- `GET /api/requests/my/helping` - Get requests user is helping with

### Sessions
- `POST /api/sessions` - Create new session
- `GET /api/sessions/:id` - Get session details
- `POST /api/sessions/:id/message` - Send message in session
- `PUT /api/sessions/:id/complete` - Complete session
- `PUT /api/sessions/:id/panic-exit` - Emergency exit from session
- `GET /api/sessions/my/active` - Get active sessions
- `GET /api/sessions/my/history` - Get session history

## 🔌 Socket.IO Events

### Client → Server
- `join` - Join with user ID and session ID
- `send_message` - Send chat message
- `typing` - Notify typing status
- `stop_typing` - Stop typing notification
- `session_updated` - Session status update
- `new_help_request` - New request created
- `help_request_accepted` - Request accepted

### Server → Client
- `user_online` - User came online
- `user_offline` - User went offline
- `receive_message` - Receive chat message
- `user_typing` - Other user is typing
- `user_stop_typing` - Other user stopped typing
- `session_update` - Session status changed
- `help_request_created` - New request available
- `request_accepted` - Your request was accepted

## 🎨 Frontend Structure

```
src/
├── App.js              # Main application component
├── index.js            # React entry point
└── index.css           # Global styles with Tailwind
```

### Main Components
- `StrangerHelpNetwork` - Root component with routing
- `LandingPage` - Marketing/landing page
- `LoginPage` - User authentication
- `RegisterPage` - New user registration
- `Dashboard` - Main app after login
- `HomeView` - Dashboard home with stats
- `BrowseHelpView` - Browse available help requests
- `ActiveSessionView` - Active help session with chat

## 🧪 Testing the Application

### Test User Credentials

After running `npm run seed`, you can use these accounts:

**Helper Account:**
- Email: `john@example.com`
- Password: `password123`

**Seeker Account:**
- Email: `sarah@example.com`
- Password: `password123`

**Both Modes:**
- Email: `mike@example.com`
- Password: `password123`

### Testing Workflow

1. **Register/Login**: Create an account or use test credentials
2. **Browse Requests**: Click "Browse Requests" to see available help requests
3. **Accept Request**: Click "Help Now" on any request
4. **Chat**: Real-time chat with the help seeker
5. **Complete**: End session with gratitude to update stats
6. **Toggle Helper Mode**: Switch between helper and seeker modes

## 🛠️ Development

### Backend Development

```bash
cd backend

# Run with nodemon for auto-reload
npm run dev

# Run production mode
npm start

# Seed database
npm run seed
```

### Frontend Development

```bash
cd frontend

# Start development server
npm start

# Build for production
npm run build

# Run tests
npm test
```

## 📦 Production Deployment

### Environment Variables

**Backend (.env):**
```
NODE_ENV=production
PORT=5000
MONGODB_URI=your_production_mongodb_uri
JWT_SECRET=your_secure_random_secret
CORS_ORIGIN=https://your-frontend-domain.com
```

**Frontend:**
```
REACT_APP_API_URL=https://your-api-domain.com/api
REACT_APP_SOCKET_URL=https://your-api-domain.com
```

### Deployment Options

**Backend:**
- Heroku
- DigitalOcean
- AWS EC2
- Google Cloud Platform

**Frontend:**
- Vercel
- Netlify
- AWS S3 + CloudFront
- Firebase Hosting

**Database:**
- MongoDB Atlas (recommended)
- Self-hosted MongoDB

## 🔧 Configuration

### MongoDB Indexes

The application automatically creates these indexes:
- Geospatial index on `location` for User and HelpRequest
- Compound indexes for efficient queries
- TTL indexes for auto-expiring documents

### Rate Limiting

Default: 100 requests per 15 minutes per IP
Configurable in `.env`:
```
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

## 🐛 Troubleshooting

### MongoDB Connection Issues

```bash
# Check if MongoDB is running
mongosh

# Start MongoDB service
# macOS:
brew services start mongodb-community

# Linux:
sudo systemctl start mongod
```

### Port Already in Use

```bash
# Find and kill process on port 5000
lsof -ti:5000 | xargs kill -9

# Or use different port in .env
PORT=5001
```

### CORS Errors

Make sure `CORS_ORIGIN` in backend `.env` matches your frontend URL

## 📝 License

MIT

## 👥 Contributors

Your Name

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📞 Support

For support, email support@strangerhelpnetwork.com or open an issue.

## 🙏 Acknowledgments

- React team for amazing framework
- Socket.IO for real-time capabilities
- MongoDB for flexible data storage
- Lucide React for beautiful icons
- Tailwind CSS for styling utilities
