import React, { useState, useEffect, createContext, useContext } from 'react';
import { Heart, MapPin, FileText, Globe, GraduationCap, Brain, Laptop, Shield, Clock, Users, AlertCircle, Check, X, Settings, Zap, Star, Send, Menu, LogOut, Bell, TrendingUp, Award, MessageCircle, ChevronRight, ArrowRight, Play, CheckCircle, Mail, Lock, User as UserIcon } from 'lucide-react';
import axios from 'axios';
import io from 'socket.io-client';

// API Configuration
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';

// Context for global state
const AppContext = createContext();

const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};

// Axios instance with interceptors
const api = axios.create({
  baseURL: API_URL
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const StrangerHelpNetwork = () => {
  const [currentPage, setCurrentPage] = useState('landing');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [socket, setSocket] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Check authentication on mount
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      fetchCurrentUser();
    } else {
      setLoading(false);
    }
  }, []);

  // Initialize Socket.IO
  useEffect(() => {
    if (isAuthenticated && user) {
      const newSocket = io(SOCKET_URL);
      
      newSocket.on('connect', () => {
        console.log('Connected to server');
        newSocket.emit('join', { userId: user.id });
      });

      setSocket(newSocket);

      return () => {
        newSocket.disconnect();
      };
    }
  }, [isAuthenticated, user]);

  const fetchCurrentUser = async () => {
    try {
      const response = await api.get('/auth/me');
      setUser(response.data.user);
      setIsAuthenticated(true);
      setCurrentPage('dashboard');
    } catch (error) {
      console.error('Auth error:', error);
      localStorage.removeItem('token');
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      localStorage.setItem('token', response.data.token);
      setUser(response.data.user);
      setIsAuthenticated(true);
      setCurrentPage('dashboard');
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Login failed'
      };
    }
  };

  const register = async (username, email, password) => {
    try {
      const response = await api.post('/auth/register', { username, email, password });
      localStorage.setItem('token', response.data.token);
      setUser(response.data.user);
      setIsAuthenticated(true);
      setCurrentPage('dashboard');
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Registration failed'
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setIsAuthenticated(false);
    setCurrentPage('landing');
    if (socket) {
      socket.disconnect();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 flex items-center justify-center">
        <div className="text-white text-2xl">Loading...</div>
      </div>
    );
  }

  return (
    <AppContext.Provider value={{
      user,
      setUser,
      socket,
      api,
      currentPage,
      setCurrentPage,
      logout
    }}>
      {!isAuthenticated ? (
        currentPage === 'landing' ? (
          <LandingPage onNavigate={setCurrentPage} />
        ) : currentPage === 'login' ? (
          <LoginPage onLogin={login} onNavigate={setCurrentPage} />
        ) : (
          <RegisterPage onRegister={register} onNavigate={setCurrentPage} />
        )
      ) : (
        <Dashboard />
      )}
    </AppContext.Provider>
  );
};

// Landing Page Component
const LandingPage = ({ onNavigate }) => {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const features = [
    {
      icon: Shield,
      title: 'Complete Privacy',
      description: 'No personal information shared. Anonymous help requests with automatic session expiry.'
    },
    {
      icon: Zap,
      title: 'Quick Help',
      description: 'Get assistance in minutes. Connect with nearby helpers for instant support.'
    },
    {
      icon: Heart,
      title: 'Build Trust',
      description: 'Earn trust points and gratitude. Help others and build your community reputation.'
    },
    {
      icon: Users,
      title: 'Community Driven',
      description: 'Join a growing network of helpers and seekers making the world a better place.'
    }
  ];

  const stats = [
    { number: '10,000+', label: 'Active Users' },
    { number: '50,000+', label: 'Helps Given' },
    { number: '98%', label: 'Satisfaction Rate' },
    { number: '150+', label: 'Cities' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 relative overflow-hidden">
      {/* Animated background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-20 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute top-40 right-20 w-96 h-96 bg-cyan-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse delay-1000"></div>
        <div className="absolute bottom-20 left-1/2 w-96 h-96 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse delay-2000"></div>
      </div>

      {/* Cursor glow */}
      <div 
        className="absolute w-96 h-96 rounded-full pointer-events-none transition-all duration-300 ease-out"
        style={{
          left: `${mousePos.x - 192}px`,
          top: `${mousePos.y - 192}px`,
          background: 'radial-gradient(circle, rgba(139, 92, 246, 0.15) 0%, transparent 70%)',
          filter: 'blur(40px)'
        }}
      />

      {/* Navigation */}
      <nav className="relative backdrop-blur-xl bg-white/5 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Heart className="text-red-500 w-8 h-8" fill="currentColor" />
            <span className="text-2xl font-bold bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent">
              Stranger Help Network
            </span>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => onNavigate('login')}
              className="px-6 py-2 text-gray-300 hover:text-white transition-colors"
            >
              Login
            </button>
            <button
              onClick={() => onNavigate('register')}
              className="px-6 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl hover:shadow-lg hover:shadow-purple-500/50 transition-all duration-300"
            >
              Get Started
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative max-w-7xl mx-auto px-6 py-20">
        <div className="text-center mb-20">
          <h1 className="text-6xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-white via-purple-200 to-cyan-200 bg-clip-text text-transparent">
            Help Without Money
          </h1>
          <h2 className="text-4xl md:text-5xl font-bold mb-6 text-white">
            Trust Without Exposure
          </h2>
          <p className="text-xl text-gray-300 mb-10 max-w-3xl mx-auto">
            Connect with strangers who care. Get help with directions, forms, translations, and more. 
            No money exchanged. No personal information shared. Just human kindness.
          </p>
          <div className="flex items-center justify-center gap-4">
            <button
              onClick={() => onNavigate('register')}
              className="group px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-2xl hover:shadow-2xl hover:shadow-purple-500/50 transition-all duration-300 flex items-center gap-2 text-lg font-semibold"
            >
              Start Helping Today
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={() => onNavigate('login')}
              className="px-8 py-4 backdrop-blur-xl bg-white/10 border border-white/20 text-white rounded-2xl hover:bg-white/20 transition-all duration-300 text-lg font-semibold"
            >
              <Play className="w-5 h-5 inline mr-2" />
              Watch Demo
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-20">
          {stats.map((stat, idx) => (
            <div
              key={idx}
              className="text-center p-6 backdrop-blur-xl bg-white/10 rounded-3xl border border-white/20 hover:border-white/30 transition-all duration-500"
            >
              <div className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent mb-2">
                {stat.number}
              </div>
              <div className="text-gray-300">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Features */}
        <div className="mb-20">
          <h3 className="text-3xl font-bold text-white text-center mb-12">
            Why Choose Us?
          </h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, idx) => (
              <div
                key={idx}
                className="group p-8 backdrop-blur-xl bg-white/10 rounded-3xl border border-white/20 hover:border-white/30 transition-all duration-500 hover:scale-105"
              >
                <div className="inline-flex p-4 bg-gradient-to-br from-purple-600 to-pink-600 rounded-2xl mb-4 group-hover:scale-110 transition-transform duration-300">
                  <feature.icon className="w-8 h-8 text-white" />
                </div>
                <h4 className="text-xl font-bold text-white mb-2">{feature.title}</h4>
                <p className="text-gray-300">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center backdrop-blur-xl bg-gradient-to-br from-purple-600/20 to-pink-600/20 rounded-3xl p-12 border border-purple-500/30">
          <h3 className="text-4xl font-bold text-white mb-4">
            Ready to Make a Difference?
          </h3>
          <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
            Join thousands of people helping each other every day. No cost, no commitment, just kindness.
          </p>
          <button
            onClick={() => onNavigate('register')}
            className="px-10 py-5 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-2xl hover:shadow-2xl hover:shadow-purple-500/50 transition-all duration-300 text-xl font-semibold"
          >
            Join Now - It's Free
          </button>
        </div>
      </div>

      {/* Footer */}
      <footer className="relative backdrop-blur-xl bg-white/5 border-t border-white/10 mt-20">
        <div className="max-w-7xl mx-auto px-6 py-10">
          <div className="text-center text-gray-400">
            <p>© 2024 Stranger Help Network. All rights reserved.</p>
            <p className="mt-2">Built with ❤️ for humanity</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

// Login Page Component
const LoginPage = ({ onLogin, onNavigate }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await onLogin(email, password);
    
    if (!result.success) {
      setError(result.message);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Heart className="text-red-500 w-16 h-16 mx-auto mb-4" fill="currentColor" />
          <h1 className="text-4xl font-bold bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent mb-2">
            Welcome Back
          </h1>
          <p className="text-gray-400">Continue helping others</p>
        </div>

        <div className="backdrop-blur-xl bg-white/10 rounded-3xl p-8 border border-white/20">
          {error && (
            <div className="mb-6 p-4 bg-red-500/20 border border-red-500/50 rounded-xl text-red-300">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-gray-300 mb-2">Email</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/50 text-white placeholder-gray-400"
                  placeholder="your@email.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-gray-300 mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/50 text-white placeholder-gray-400"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl hover:shadow-lg hover:shadow-purple-500/50 transition-all duration-300 font-semibold disabled:opacity-50"
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() => onNavigate('register')}
              className="text-gray-400 hover:text-white transition-colors"
            >
              Don't have an account? <span className="text-purple-400">Sign up</span>
            </button>
          </div>

          <div className="mt-4 text-center">
            <button
              onClick={() => onNavigate('landing')}
              className="text-gray-400 hover:text-white transition-colors text-sm"
            >
              ← Back to home
            </button>
          </div>
        </div>

        {/* Test Credentials Info */}
        <div className="mt-6 p-4 backdrop-blur-xl bg-blue-500/10 border border-blue-500/30 rounded-xl">
          <p className="text-sm text-blue-300 text-center mb-2">Test Credentials:</p>
          <p className="text-xs text-blue-200 text-center">Email: john@example.com</p>
          <p className="text-xs text-blue-200 text-center">Password: password123</p>
        </div>
      </div>
    </div>
  );
};

// Register Page Component  
const RegisterPage = ({ onRegister, onNavigate }) => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    const result = await onRegister(username, email, password);
    
    if (!result.success) {
      setError(result.message);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Heart className="text-red-500 w-16 h-16 mx-auto mb-4" fill="currentColor" />
          <h1 className="text-4xl font-bold bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent mb-2">
            Join Our Community
          </h1>
          <p className="text-gray-400">Start helping and getting help today</p>
        </div>

        <div className="backdrop-blur-xl bg-white/10 rounded-3xl p-8 border border-white/20">
          {error && (
            <div className="mb-6 p-4 bg-red-500/20 border border-red-500/50 rounded-xl text-red-300">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-gray-300 mb-2">Username</label>
              <div className="relative">
                <UserIcon className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  minLength={3}
                  maxLength={30}
                  className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/50 text-white placeholder-gray-400"
                  placeholder="johndoe"
                />
              </div>
            </div>

            <div>
              <label className="block text-gray-300 mb-2">Email</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/50 text-white placeholder-gray-400"
                  placeholder="your@email.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-gray-300 mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/50 text-white placeholder-gray-400"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div>
              <label className="block text-gray-300 mb-2">Confirm Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  minLength={6}
                  className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/50 text-white placeholder-gray-400"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl hover:shadow-lg hover:shadow-purple-500/50 transition-all duration-300 font-semibold disabled:opacity-50"
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() => onNavigate('login')}
              className="text-gray-400 hover:text-white transition-colors"
            >
              Already have an account? <span className="text-purple-400">Login</span>
            </button>
          </div>

          <div className="mt-4 text-center">
            <button
              onClick={() => onNavigate('landing')}
              className="text-gray-400 hover:text-white transition-colors text-sm"
            >
              ← Back to home
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Dashboard Component (Main App after login)
const Dashboard = () => {
  const { user, setUser, socket, api, logout } = useApp();
  const [view, setView] = useState('home');
  const [helpRequests, setHelpRequests] = useState([]);
  const [activeSession, setActiveSession] = useState(null);
  const [showPanicModal, setShowPanicModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const categories = [
    { id: 'directions', name: 'Directions', icon: MapPin, gradient: 'from-blue-500 to-cyan-500' },
    { id: 'forms', name: 'Forms', icon: FileText, gradient: 'from-green-500 to-emerald-500' },
    { id: 'translation', name: 'Translation', icon: Globe, gradient: 'from-purple-500 to-pink-500' },
    { id: 'academic', name: 'Academic', icon: GraduationCap, gradient: 'from-orange-500 to-red-500' },
    { id: 'emotional', name: 'Support', icon: Brain, gradient: 'from-pink-500 to-rose-500' },
    { id: 'digital', name: 'Digital Help', icon: Laptop, gradient: 'from-indigo-500 to-violet-500' }
  ];

  useEffect(() => {
    if (view === 'browseHelp') {
      fetchHelpRequests();
    }
  }, [view]);

  const fetchHelpRequests = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get('/requests');
      setHelpRequests(response.data.helpRequests);
    } catch (error) {
      console.error('Error fetching help requests:', error);
      setError(error.response?.data?.message || 'Failed to load help requests. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const toggleHelperMode = async () => {
    try {
      setError(null);
      const response = await api.put('/auth/toggle-helper-mode');
      setUser({ ...user, helperMode: response.data.helperMode, alias: response.data.alias });
    } catch (error) {
      console.error('Error toggling helper mode:', error);
      setError(error.response?.data?.message || 'Failed to toggle helper mode. Please try again.');
    }
  };

  const startHelping = async (request) => {
    try {
      setError(null);
      // Accept the request
      await api.put(`/requests/${request._id}/accept`);
      
      // Create session
      const response = await api.post('/sessions', {
        helpRequestId: request._id
      });
      
      setActiveSession(response.data.session);
      setView('activeSession');
      
      // Join socket room
      if (socket) {
        socket.emit('join', {
          userId: user.id,
          sessionId: response.data.session._id
        });
      }
    } catch (error) {
      console.error('Error starting help:', error);
      setError(error.response?.data?.message || 'Failed to start helping. Please try again.');
    }
  };

  const endSession = async (withGratitude = false) => {
    if (!activeSession) return;
    
    try {
      setError(null);
      await api.put(`/sessions/${activeSession._id}/complete`, {
        gratitude: withGratitude
      });
      
      // Update user stats
      if (withGratitude) {
        setUser({
          ...user,
          stats: {
            ...user.stats,
            helpsGiven: user.stats.helpsGiven + 1,
            gratitudeReceived: user.stats.gratitudeReceived + 1
          }
        });
      }
      
      setActiveSession(null);
      setView('home');
    } catch (error) {
      console.error('Error ending session:', error);
      setError(error.response?.data?.message || 'Failed to end session. Please try again.');
    }
  };

  const panicExit = async () => {
    if (!activeSession) return;
    
    try {
      setError(null);
      await api.put(`/sessions/${activeSession._id}/panic-exit`);
      setShowPanicModal(false);
      setActiveSession(null);
      setView('home');
    } catch (error) {
      console.error('Error panic exit:', error);
      setError(error.response?.data?.message || 'Failed to exit session. Please try again or close the browser.');
    }
  };

  // Home View
  if (view === 'home') {
    return <HomeView 
      user={user}
      categories={categories}
      toggleHelperMode={toggleHelperMode}
      setView={setView}
      logout={logout}
      error={error}
      setError={setError}
    />;
  }

  // Browse Help View
  if (view === 'browseHelp') {
    return <BrowseHelpView
      helpRequests={helpRequests}
      categories={categories}
      startHelping={startHelping}
      setView={setView}
      loading={loading}
      error={error}
      setError={setError}
    />;
  }

  // Active Session View
  if (view === 'activeSession' && activeSession) {
    return <ActiveSessionView
      activeSession={activeSession}
      categories={categories}
      endSession={endSession}
      setShowPanicModal={setShowPanicModal}
      showPanicModal={showPanicModal}
      panicExit={panicExit}
      socket={socket}
      user={user}
      api={api}
      setError={setError}
    />;
  }

  return null;
};

// Home View Component
const HomeView = ({ user, categories, toggleHelperMode, setView, logout, error, setError }) => {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 relative overflow-hidden">
      {/* Error Banner */}
      {error && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 max-w-md w-full px-4">
          <div className="p-4 bg-red-500/20 backdrop-blur-xl border border-red-500/50 rounded-xl text-red-300 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span className="text-sm">{error}</span>
            </div>
            <button onClick={() => setError(null)} className="text-red-300 hover:text-white ml-2">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-20 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute top-40 right-20 w-72 h-72 bg-cyan-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse delay-1000"></div>
        <div className="absolute bottom-20 left-1/2 w-72 h-72 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse delay-2000"></div>
      </div>

      {/* Cursor glow effect */}
      <div 
        className="absolute w-96 h-96 rounded-full pointer-events-none transition-all duration-300 ease-out"
        style={{
          left: `${mousePos.x - 192}px`,
          top: `${mousePos.y - 192}px`,
          background: 'radial-gradient(circle, rgba(139, 92, 246, 0.15) 0%, transparent 70%)',
          filter: 'blur(40px)'
        }}
      />

      {/* Glassmorphic Header */}
      <header className="relative backdrop-blur-xl bg-white/5 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Heart className="text-red-500 w-10 h-10 animate-pulse" fill="currentColor" />
              <div className="absolute inset-0 bg-red-500 rounded-full blur-xl opacity-50 animate-pulse"></div>
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-white via-purple-200 to-cyan-200 bg-clip-text text-transparent">
                Stranger Help Network
              </h1>
              <p className="text-xs text-gray-400 flex items-center gap-2">
                <Zap className="w-3 h-3 text-yellow-400" />
                Helping without money. Trust without exposure.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right backdrop-blur-sm bg-white/5 px-4 py-2 rounded-xl border border-white/10">
              <p className="text-sm font-semibold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
                {user.alias}
              </p>
              <p className="text-xs text-gray-400 flex items-center gap-1 justify-end">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                Active
              </p>
            </div>
            <button 
              onClick={logout}
              className="p-3 hover:bg-white/10 rounded-xl transition-all duration-300 backdrop-blur-sm border border-white/5 group"
            >
              <LogOut className="w-5 h-5 text-gray-300 group-hover:text-red-400 transition-colors duration-300" />
            </button>
          </div>
        </div>
      </header>

      <div className="relative max-w-7xl mx-auto px-6 py-10">
        {/* Helper Mode Card */}
        <div className="backdrop-blur-xl bg-white/10 rounded-3xl shadow-2xl p-8 mb-8 border border-white/20 hover:border-white/30 transition-all duration-500 group">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-5">
              <div className={`p-4 rounded-2xl transition-all duration-500 ${
                user.helperMode 
                  ? 'bg-gradient-to-br from-green-500 to-emerald-500 shadow-lg shadow-green-500/50' 
                  : 'bg-white/5 border border-white/10'
              }`}>
                <Users className={`w-8 h-8 ${user.helperMode ? 'text-white' : 'text-gray-400'}`} />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-white mb-1">Helper Mode</h3>
                <p className="text-sm text-gray-300">
                  {user.helperMode ? '✨ You are available to help others' : 'Turn on to start helping strangers'}
                </p>
              </div>
            </div>
            <button
              onClick={toggleHelperMode}
              className={`relative w-20 h-10 rounded-full transition-all duration-500 ${
                user.helperMode ? 'bg-gradient-to-r from-green-500 to-emerald-500 shadow-lg shadow-green-500/50' : 'bg-gray-700/50 border border-white/10'
              }`}
            >
              <div className={`absolute top-1 left-1 w-8 h-8 bg-white rounded-full shadow-lg transition-all duration-500 flex items-center justify-center ${
                user.helperMode ? 'translate-x-10' : ''
              }`}>
                {user.helperMode ? <Check className="w-4 h-4 text-green-600" /> : <X className="w-4 h-4 text-gray-400" />}
              </div>
            </button>
          </div>

          {user.helperMode && (
            <div className="mt-6 pt-6 border-t border-white/10 animate-fadeIn">
              <div className="grid grid-cols-3 gap-6">
                <div className="text-center p-4 rounded-2xl bg-gradient-to-br from-green-500/20 to-emerald-500/20 backdrop-blur-sm border border-green-500/30">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <Star className="w-5 h-5 text-green-400 fill-green-400" />
                    <p className="text-3xl font-bold bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">
                      {user.stats.helpsGiven}
                    </p>
                  </div>
                  <p className="text-xs text-gray-300">Helps Given</p>
                </div>
                <div className="text-center p-4 rounded-2xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 backdrop-blur-sm border border-purple-500/30">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <Heart className="w-5 h-5 text-purple-400 fill-purple-400" />
                    <p className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                      {user.stats.gratitudeReceived}
                    </p>
                  </div>
                  <p className="text-xs text-gray-300">Thank Yous</p>
                </div>
                <div className="text-center p-4 rounded-2xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20 backdrop-blur-sm border border-blue-500/30">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <Shield className="w-5 h-5 text-blue-400" />
                    <p className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                      {user.stats.trustLevel}
                    </p>
                  </div>
                  <p className="text-xs text-gray-300">Trust Level</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <button
            onClick={() => setView('requestHelp')}
            className="group relative overflow-hidden backdrop-blur-xl bg-gradient-to-br from-blue-600/30 to-cyan-600/30 rounded-3xl p-8 border border-blue-500/30 hover:border-blue-400/50 transition-all duration-500 hover:shadow-2xl hover:shadow-blue-500/30 hover:scale-[1.02]"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/0 to-cyan-500/0 group-hover:from-blue-500/10 group-hover:to-cyan-500/10 transition-all duration-500"></div>
            <div className="relative flex items-center gap-4">
              <div className="p-4 bg-white/10 rounded-2xl backdrop-blur-sm group-hover:scale-110 transition-transform duration-300">
                <AlertCircle className="w-10 h-10 text-blue-300" />
              </div>
              <div className="text-left">
                <h3 className="text-2xl font-bold text-white mb-1">Request Help</h3>
                <p className="text-sm text-blue-200">Need assistance with something?</p>
              </div>
            </div>
          </button>

          <button
            onClick={() => setView('browseHelp')}
            className="group relative overflow-hidden backdrop-blur-xl bg-gradient-to-br from-purple-600/30 to-pink-600/30 rounded-3xl p-8 border border-purple-500/30 hover:border-purple-400/50 transition-all duration-500 hover:shadow-2xl hover:shadow-purple-500/30 hover:scale-[1.02]"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/0 to-pink-500/0 group-hover:from-purple-500/10 group-hover:to-pink-500/10 transition-all duration-500"></div>
            <div className="relative flex items-center gap-4">
              <div className="p-4 bg-white/10 rounded-2xl backdrop-blur-sm group-hover:scale-110 transition-transform duration-300">
                <Users className="w-10 h-10 text-purple-300" />
              </div>
              <div className="text-left">
                <h3 className="text-2xl font-bold text-white mb-1">Browse Requests</h3>
                <p className="text-sm text-purple-200">See who needs help nearby</p>
              </div>
            </div>
          </button>
        </div>

        {/* Categories */}
        <div className="backdrop-blur-xl bg-white/10 rounded-3xl shadow-2xl p-8 mb-8 border border-white/20">
          <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
            <Zap className="w-6 h-6 text-yellow-400" />
            Help Categories
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {categories.map(cat => {
              const IconComponent = cat.icon;
              return (
                <button
                  key={cat.id}
                  className="group relative overflow-hidden backdrop-blur-sm bg-white/5 rounded-2xl p-6 border border-white/10 hover:border-white/30 transition-all duration-500 hover:shadow-xl hover:scale-105"
                >
                  <div className={`absolute inset-0 bg-gradient-to-br ${cat.gradient} opacity-0 group-hover:opacity-20 transition-opacity duration-500`}></div>
                  <div className="relative">
                    <IconComponent className="w-8 h-8 text-gray-300 group-hover:text-white mb-3 transition-colors duration-300" />
                    <p className="font-semibold text-gray-300 group-hover:text-white transition-colors duration-300">{cat.name}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Safety Features */}
        <div className="relative overflow-hidden backdrop-blur-xl bg-gradient-to-br from-red-600/20 to-orange-600/20 rounded-3xl p-8 border border-red-500/30">
          <div className="absolute top-0 right-0 w-64 h-64 bg-red-500/20 rounded-full filter blur-3xl"></div>
          <div className="relative flex items-start gap-4">
            <div className="p-4 bg-red-500/20 rounded-2xl backdrop-blur-sm">
              <Shield className="w-8 h-8 text-red-300" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white mb-3">Your Safety Matters</h3>
              <ul className="space-y-2 text-sm text-gray-300">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-400" />
                  Sessions auto-expire after 15 minutes
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-400" />
                  No personal information shared
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-400" />
                  Panic exit available anytime
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-400" />
                  All chats are encrypted & temporary
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Browse Help View Component
const BrowseHelpView = ({ helpRequests, categories, startHelping, setView, loading, error, setError }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 relative overflow-hidden">
      {/* Error Banner */}
      {error && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 max-w-md w-full px-4">
          <div className="p-4 bg-red-500/20 backdrop-blur-xl border border-red-500/50 rounded-xl text-red-300 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span className="text-sm">{error}</span>
            </div>
            <button onClick={() => setError(null)} className="text-red-300 hover:text-white ml-2">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-20 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute bottom-20 right-20 w-72 h-72 bg-cyan-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
      </div>

      <header className="relative backdrop-blur-xl bg-white/5 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">
          <button 
            onClick={() => setView('home')} 
            className="flex items-center gap-2 text-gray-300 hover:text-white transition-colors backdrop-blur-sm bg-white/5 px-4 py-2 rounded-xl border border-white/10 hover:border-white/20"
          >
            <X className="w-5 h-5" />
            <span className="font-medium">Back</span>
          </button>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent">
            Available Help Requests
          </h2>
          <div className="w-24" />
        </div>
      </header>

      <div className="relative max-w-5xl mx-auto px-6 py-8">
        {loading ? (
          <div className="text-center text-white py-20">
            <div className="text-2xl">Loading help requests...</div>
          </div>
        ) : helpRequests.length === 0 ? (
          <div className="text-center backdrop-blur-xl bg-white/10 rounded-3xl p-12 border border-white/20">
            <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-white mb-2">No Help Requests Available</h3>
            <p className="text-gray-300">Check back soon or create your own request!</p>
          </div>
        ) : (
          <div className="space-y-5">
            {helpRequests.map((request, idx) => {
              const RequestIcon = request.icon || MapPin;
              const category = categories.find(c => c.id === request.category);
              
              return (
                <div 
                  key={request._id} 
                  className="group backdrop-blur-xl bg-white/10 rounded-3xl shadow-2xl p-8 border border-white/20 hover:border-white/30 transition-all duration-500 hover:shadow-2xl hover:scale-[1.02] animate-fadeIn"
                  style={{ animationDelay: `${idx * 100}ms` }}
                >
                  <div className="flex items-start gap-6">
                    <div className={`relative p-5 rounded-2xl bg-gradient-to-br ${category?.gradient || 'from-gray-500 to-gray-600'} shadow-lg`}>
                      <RequestIcon className="w-8 h-8 text-white" />
                      {request.urgent && (
                        <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full animate-pulse border-2 border-white"></div>
                      )}
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="text-xl font-bold text-white mb-2">{request.title}</h3>
                          <p className="text-sm text-gray-300">{request.description}</p>
                        </div>
                        {request.urgent && (
                          <span className="px-3 py-1 bg-red-500/20 border border-red-500/50 text-red-300 text-xs font-bold rounded-full animate-pulse">
                            URGENT
                          </span>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-6 text-sm text-gray-400 mb-4">
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-blue-400" />
                          <span>{request._doc?.distance || request.distance || 'Online'}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-purple-400" />
                          <span>{request.estimatedTime} mins</span>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-sm ${
                          request.type === 'online' 
                            ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30' 
                            : 'bg-green-500/20 text-green-300 border border-green-500/30'
                        }`}>
                          {request.type === 'online' ? '💻 Online' : '📍 In-Person'}
                        </span>
                      </div>

                      <button
                        onClick={() => startHelping(request)}
                        className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white px-8 py-3 rounded-xl hover:shadow-lg hover:shadow-blue-500/50 transition-all duration-300 font-semibold group-hover:scale-105"
                      >
                        Help Now →
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

// Active Session View Component
const ActiveSessionView = ({ activeSession, categories, endSession, setShowPanicModal, showPanicModal, panicExit, socket, user, api, setError }) => {
  const [timeLeft, setTimeLeft] = useState(15);
  const [messages, setMessages] = useState(activeSession.messages || [
    { sender: 'requester', text: 'Hi! Thank you so much for helping me!' },
    { sender: 'helper', text: 'Happy to help! What do you need assistance with?' }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          endSession(false);
          return 0;
        }
        return prev - 1;
      });
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  // Socket event listeners
  useEffect(() => {
    if (!socket) return;

    socket.on('receive_message', (message) => {
      setMessages(prev => [...prev, message]);
    });

    socket.on('user_typing', () => {
      setIsTyping(true);
    });

    socket.on('user_stop_typing', () => {
      setIsTyping(false);
    });

    return () => {
      socket.off('receive_message');
      socket.off('user_typing');
      socket.off('user_stop_typing');
    };
  }, [socket]);

  const sendMessage = async () => {
    if (!inputMessage.trim()) return;

    const senderRole = activeSession.helper._id === user.id ? 'helper' : 'requester';
    
    const message = {
      sender: senderRole,
      text: inputMessage.trim(),
      timestamp: new Date()
    };

    try {
      await api.post(`/sessions/${activeSession._id}/message`, {
        text: inputMessage.trim()
      });

      setMessages([...messages, message]);
      
      if (socket) {
        socket.emit('send_message', {
          sessionId: activeSession._id,
          message
        });
      }
      
      setInputMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
      setError(error.response?.data?.message || 'Failed to send message. Please try again.');
    }
  };

  const handleTyping = () => {
    if (socket) {
      socket.emit('typing', {
        sessionId: activeSession._id,
        userId: user.id
      });
    }
  };

  const handleStopTyping = () => {
    if (socket) {
      socket.emit('stop_typing', {
        sessionId: activeSession._id,
        userId: user.id
      });
    }
  };

  if (!activeSession) return null;

  const SessionIcon = categories.find(c => c.id === activeSession.helpRequest?.category)?.icon || MapPin;
  const category = categories.find(c => c.id === activeSession.helpRequest?.category);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 flex flex-col relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse delay-1000"></div>
      </div>

      <header className="relative backdrop-blur-xl bg-white/5 border-b border-white/10 z-10">
        <div className="max-w-5xl mx-auto px-6 py-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-2xl bg-gradient-to-br ${category?.gradient || 'from-gray-500 to-gray-600'} shadow-lg`}>
                <SessionIcon className="w-7 h-7 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">{activeSession.helpRequest?.title || 'Help Session'}</h3>
                <p className="text-sm text-gray-400">
                  {activeSession.helper._id === user.id 
                    ? `Helping ${activeSession.requester.alias}` 
                    : `Being helped by ${activeSession.helper.alias}`}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="text-right backdrop-blur-sm bg-white/5 px-5 py-3 rounded-xl border border-white/10">
                <p className="text-lg font-bold bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent">
                  {timeLeft} min
                </p>
                <p className="text-xs text-gray-400">expires</p>
              </div>
              <button
                onClick={() => setShowPanicModal(true)}
                className="bg-gradient-to-r from-red-600 to-red-700 text-white px-5 py-3 rounded-xl hover:shadow-lg hover:shadow-red-500/50 transition-all duration-300 flex items-center gap-2 font-semibold"
              >
                <Shield className="w-5 h-5" />
                Panic Exit
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="relative flex-1 max-w-5xl w-full mx-auto px-6 py-8 flex flex-col z-10">
        <div className="flex-1 backdrop-blur-xl bg-white/10 rounded-3xl shadow-2xl p-6 mb-6 overflow-y-auto border border-white/20">
          <div className="space-y-4">
            {messages.map((msg, idx) => {
              const isHelper = activeSession.helper._id === user.id;
              const isOwnMessage = (msg.sender === 'helper' && isHelper) || (msg.sender === 'requester' && !isHelper);
              
              return (
                <div 
                  key={idx} 
                  className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'} animate-fadeIn`}
                  style={{ animationDelay: `${idx * 100}ms` }}
                >
                  <div className={`max-w-md px-5 py-3 rounded-2xl backdrop-blur-sm ${
                    isOwnMessage
                      ? 'bg-gradient-to-br from-blue-600 to-cyan-600 text-white rounded-br-sm shadow-lg' 
                      : 'bg-white/10 text-gray-200 rounded-bl-sm border border-white/20'
                  }`}>
                    {msg.text}
                  </div>
                </div>
              );
            })}
            {isTyping && (
              <div className="flex justify-start animate-fadeIn">
                <div className="max-w-md px-5 py-3 rounded-2xl backdrop-blur-sm bg-white/10 text-gray-400 rounded-bl-sm border border-white/20">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200"></div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="backdrop-blur-xl bg-white/10 rounded-3xl shadow-2xl p-5 border border-white/20">
          <div className="flex gap-3 mb-4">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter') sendMessage();
              }}
              onFocus={handleTyping}
              onBlur={handleStopTyping}
              placeholder="Type your message..."
              className="flex-1 px-5 py-4 bg-white/5 border border-white/20 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-white placeholder-gray-400 backdrop-blur-sm"
            />
            <button
              onClick={sendMessage}
              className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white px-8 py-4 rounded-2xl hover:shadow-lg hover:shadow-blue-500/50 transition-all duration-300 font-semibold flex items-center gap-2"
            >
              <Send className="w-5 h-5" />
              Send
            </button>
          </div>
          
          <div className="flex gap-3">
            <button
              onClick={() => endSession(true)}
              className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 text-white px-6 py-3 rounded-2xl hover:shadow-lg hover:shadow-green-500/50 transition-all duration-300 flex items-center justify-center gap-2 font-semibold"
            >
              <Heart className="w-5 h-5" fill="currentColor" />
              Complete & Send Gratitude
            </button>
            <button
              onClick={() => endSession(false)}
              className="px-6 py-3 backdrop-blur-sm bg-white/5 border border-white/20 rounded-2xl hover:bg-white/10 transition-all duration-300 text-gray-300 hover:text-white font-semibold"
            >
              End Session
            </button>
          </div>
        </div>
      </div>

      {/* Panic Exit Modal */}
      {showPanicModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <div className="backdrop-blur-xl bg-white/10 rounded-3xl shadow-2xl p-8 max-w-md w-full border border-white/20 animate-fadeIn">
            <div className="text-center mb-6">
              <div className="inline-flex p-4 bg-red-500/20 rounded-2xl mb-4">
                <Shield className="w-12 h-12 text-red-400" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">Exit Session Immediately?</h3>
              <p className="text-gray-300">
                This will immediately end the session and clear all messages. The other person will be notified you had to leave.
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={panicExit}
                className="flex-1 bg-gradient-to-r from-red-600 to-red-700 text-white px-6 py-3 rounded-2xl hover:shadow-lg hover:shadow-red-500/50 transition-all duration-300 font-semibold"
              >
                Yes, Exit Now
              </button>
              <button
                onClick={() => setShowPanicModal(false)}
                className="flex-1 backdrop-blur-sm bg-white/5 border border-white/20 rounded-2xl hover:bg-white/10 transition-all duration-300 text-gray-300 hover:text-white font-semibold"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StrangerHelpNetwork;
