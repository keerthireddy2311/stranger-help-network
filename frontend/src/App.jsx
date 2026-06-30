import RequestHelpView from "./RequestHelpView";
import SiteScannerView from "./SiteScannerView";
import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { Heart, MapPin, FileText, Globe, GraduationCap, Brain, Laptop, Shield, Clock, Users, AlertCircle, Check, X, Settings, Zap, Star, Send, Menu, LogOut, Bell, TrendingUp, Award, MessageCircle, ChevronRight, ArrowRight, Play, CheckCircle, Mail, Lock, User as UserIcon, Search } from 'lucide-react';
import { authAPI, helpRequestsAPI, sessionsAPI, usersAPI } from './services/api';
import { io } from 'socket.io-client';

const RegisterPageComponent = ({ setCurrentPage, handleRegisterSubmit }) => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await handleRegisterSubmit({ username, email, password });
      setUsername('');
      setEmail('');
      setPassword('');
    } finally {
      setLoading(false);
    }
  };

  return (
  <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 flex items-center justify-center relative overflow-hidden p-6">
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div className="absolute top-20 left-20 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
      <div className="absolute bottom-20 right-20 w-96 h-96 bg-cyan-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
    </div>

    <div className="relative backdrop-blur-xl bg-white/10 rounded-3xl shadow-2xl p-8 max-w-md w-full border border-white/20">
      <div className="text-center mb-8">
        <Heart className="w-16 h-16 text-red-500 mx-auto mb-4" fill="currentColor" />
        <h2 className="text-3xl font-bold text-white mb-2">Join the Network</h2>
        <p className="text-gray-300">Start helping strangers today</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Username <span className="text-xs text-gray-400">(min 3 characters)</span>
          </label>
          <div className="relative pointer-events-auto">
            <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
            <input
              type="text"
              required
              minLength={3}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 text-white placeholder-gray-400 pointer-events-auto"
              placeholder="Choose a username"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Email
          </label>
          <div className="relative pointer-events-auto">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 text-white placeholder-gray-400 pointer-events-auto"
              placeholder="your@email.com"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Password <span className="text-xs text-gray-400">(min 6 characters)</span>
          </label>
          <div className="relative pointer-events-auto">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 text-white placeholder-gray-400 pointer-events-auto"
              placeholder="••••••••"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 rounded-xl hover:shadow-lg hover:shadow-purple-500/50 transition-all duration-300 font-semibold disabled:opacity-50"
        >
          {loading ? 'Creating account...' : 'Create Account'}
        </button>
      </form>

      <div className="mt-6 text-center">
        <p className="text-gray-300">
          Already have an account?{' '}
          <button
            onClick={() => setCurrentPage('login')}
            className="text-purple-400 hover:text-purple-300 font-semibold"
          >
            Login
          </button>
        </p>
        <button
          onClick={() => setCurrentPage('landing')}
          className="mt-4 text-gray-400 hover:text-gray-300 text-sm"
        >
          ← Back to home
        </button>
      </div>
    </div>
  </div>
  );
};

const StrangerHelpNetwork = () => {

  // Auth state
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [currentPage, setCurrentPage] = useState('landing');
  
  // App state
  const [view, setView] = useState('home');
  const [helperMode, setHelperMode] = useState(false);
  const [helpRequests, setHelpRequests] = useState([]);
  const [activeSession, setActiveSession] = useState(null);
  const [helpText, setHelpText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [showPanicModal, setShowPanicModal] = useState(false);
  const [socket, setSocket] = useState(null);
  const [loading, setLoading] = useState(false);
  const [botReply, setBotReply] = useState('');
  const glowRef = useRef(null);

  // Form states
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [registerForm, setRegisterForm] = useState({ username: '', email: '', password: '' });

  const categories = [
    { id: 'directions', name: 'Directions', icon: MapPin, gradient: 'from-blue-500 to-cyan-500' },
    { id: 'forms', name: 'Forms', icon: FileText, gradient: 'from-green-500 to-emerald-500' },
    { id: 'translation', name: 'Translation', icon: Globe, gradient: 'from-purple-500 to-pink-500' },
    { id: 'academic', name: 'Academic', icon: GraduationCap, gradient: 'from-orange-500 to-red-500' },
    { id: 'emotional', name: 'Support', icon: Brain, gradient: 'from-pink-500 to-rose-500' },
    { id: 'digital', name: 'Digital Help', icon: Laptop, gradient: 'from-indigo-500 to-violet-500' }
  ];

  // Mouse move effect
  useEffect(() => {
  const handleMouseMove = (e) => {
    if (!glowRef.current) return;

    glowRef.current.style.left = `${e.clientX - 192}px`;
    glowRef.current.style.top = `${e.clientY - 192}px`;
  };

  window.addEventListener("mousemove", handleMouseMove);
  return () => window.removeEventListener("mousemove", handleMouseMove);
}, []);


  // Check auth on mount
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      fetchCurrentUser();
    }
  }, []);

  // Initialize socket
  useEffect(() => {
    if (isAuthenticated) {
      const newSocket = io('http://localhost:5000');
      setSocket(newSocket);

      return () => newSocket.close();
    }
  }, [isAuthenticated]);

  // Fetch current user
  const fetchCurrentUser = async () => {
    try {
      const response = await authAPI.getMe();
      setCurrentUser(response.data);
      setIsAuthenticated(true);
      setHelperMode(response.data.isHelperMode);
      setCurrentPage('app');
    } catch (error) {
      localStorage.removeItem('token');
      setIsAuthenticated(false);
    }
  };

  // Fetch help requests
  const fetchHelpRequests = async () => {
    try {
      const response = await helpRequestsAPI.getAll();
      const requestsWithIcons = response.data.map(req => ({
        ...req,
        icon: categories.find(c => c.id === req.category)?.icon || MapPin
      }));
      setHelpRequests(requestsWithIcons);
    } catch (error) {
      console.error('Error fetching help requests:', error);
    }
  };

  // Handle login
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await authAPI.login(loginForm);
      localStorage.setItem('token', response.data.token);
      setCurrentUser(response.data);
      setIsAuthenticated(true);
      setCurrentPage('app');
      setLoginForm({ email: '', password: '' });
    } catch (error) {
      alert(error.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  // Handle logout
  const handleLogout = async () => {
    try {
      await authAPI.logout();
      localStorage.removeItem('token');
      setIsAuthenticated(false);
      setCurrentUser(null);
      setCurrentPage('landing');
      setView('home');
      if (socket) socket.close();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  // Toggle helper mode
  const toggleHelperMode = async () => {
    try {
      const response = await usersAPI.toggleHelperMode();
      setHelperMode(response.data.isHelperMode);
      if (response.data.isHelperMode) {
        fetchHelpRequests();
      }
    } catch (error) {
      console.error('Error toggling helper mode:', error);
    }
  };

  // Accept help request
  const startHelping = async (request) => {
    try {
      // Accept the request
      await helpRequestsAPI.accept(request._id);
      
      // Create session
      const sessionResponse = await sessionsAPI.create(request._id);
      setActiveSession({
        ...sessionResponse.data,
        ...request
      });
      
      // Join socket room
      if (socket) {
        socket.emit('join-session', sessionResponse.data._id);
      }
      
      setView('activeSession');
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to accept request');
    }
  };

  // End session
  const endSession = async (withGratitude = false) => {
    try {
      if (activeSession) {
        await sessionsAPI.complete(activeSession._id, { gratitude: withGratitude });
        
        if (socket) {
          socket.emit('leave-session', activeSession._id);
        }
      }
      
      setActiveSession(null);
      setView('home');
      
      if (currentUser) {
        await fetchCurrentUser(); // Refresh user stats
      }
    } catch (error) {
      console.error('Error ending session:', error);
    }
  };

  // Panic exit
  const panicExit = async () => {
    try {
      if (activeSession) {
        await sessionsAPI.panicExit(activeSession._id);
        
        if (socket) {
          socket.emit('leave-session', activeSession._id);
        }
      }
      
      setShowPanicModal(false);
      setActiveSession(null);
      setView('home');
    } catch (error) {
      console.error('Error in panic exit:', error);
    }
  };

  // Fetch help requests when helper mode is enabled
  useEffect(() => {
    if (isAuthenticated && helperMode) {
      fetchHelpRequests();
    }
  }, [isAuthenticated, helperMode]);

  // Landing Page
  const LandingPage = () => (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-20 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute top-40 right-20 w-96 h-96 bg-cyan-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse delay-1000"></div>
        <div className="absolute bottom-20 left-1/2 w-96 h-96 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse delay-2000"></div>
      </div>

      {/* Cursor glow */}
      <div
  ref={glowRef}
  className="absolute w-96 h-96 rounded-full pointer-events-none transition-all duration-200"
  style={{
    left: "0px",
    top: "0px",
    background:
      "radial-gradient(circle, rgba(139,92,246,0.18) 0%, transparent 70%)",
    filter: "blur(40px)",
  }}
/>



      {/* Header */}
      <header className="relative backdrop-blur-sm bg-white/5 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Heart className="text-red-500 w-10 h-10" fill="currentColor" />
            <h1 className="text-2xl font-bold text-white">Stranger Help Network</h1>
          </div>
          <div className="flex gap-4">
            <button
              onClick={() => setCurrentPage('login')}
              className="px-6 py-2 text-white hover:text-purple-300 transition-colors font-medium"
            >
              Login
            </button>
            <button
              onClick={() => setCurrentPage('register')}
              className="px-6 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl hover:shadow-lg hover:shadow-purple-500/50 transition-all duration-300 font-medium"
            >
              Get Started
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <div className="relative max-w-7xl mx-auto px-6 py-20">
        <div className="text-center mb-16">
          <h2 className="text-6xl font-bold bg-gradient-to-r from-white via-purple-200 to-cyan-200 bg-clip-text text-transparent mb-6">
            Help Strangers.
            <br />
            Build Trust.
            <br />
            Stay Anonymous.
          </h2>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto mb-8">
            Connect with people who need help nearby. No money involved. No personal information shared. Just pure human kindness.
          </p>
          <button
            onClick={() => setCurrentPage('register')}
            className="group px-10 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-2xl hover:shadow-2xl hover:shadow-purple-500/50 transition-all duration-300 font-semibold text-lg flex items-center gap-2 mx-auto"
          >
            Start Helping Today
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-8 mb-20">
          {[
            {
              icon: Shield,
              title: 'Anonymous & Safe',
              description: 'No personal information shared. Sessions auto-expire. Panic exit available anytime.'
            },
            {
              icon: Zap,
              title: 'Quick & Easy',
              description: 'Post a request or browse nearby. Help happens in minutes, not hours.'
            },
            {
              icon: Heart,
              title: 'Build Trust',
              description: 'Earn trust levels and badges. Help others and receive gratitude.'
            }
          ].map((feature, idx) => {
            const IconComponent = feature.icon;
            return (
              <div key={idx} className="backdrop-blur-xl bg-white/10 rounded-3xl p-8 border border-white/20 hover:border-white/30 transition-all duration-500">
                <IconComponent className="w-12 h-12 text-purple-400 mb-4" />
                <h3 className="text-2xl font-bold text-white mb-3">{feature.title}</h3>
                <p className="text-gray-300">{feature.description}</p>
              </div>
            );
          })}
        </div>

        {/* Categories Preview */}
        <div className="backdrop-blur-xl bg-white/10 rounded-3xl p-8 border border-white/20">
          <h3 className="text-3xl font-bold text-white mb-8 text-center">Help Categories</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map(cat => {
              const IconComponent = cat.icon;
              return (
                <div key={cat.id} className="backdrop-blur-sm bg-white/5 rounded-2xl p-6 border border-white/10 text-center">
                  <IconComponent className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                  <p className="font-semibold text-gray-300">{cat.name}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );

  // Login Page
  const LoginPage = () => {
    const emailRef = useRef(null);

    useEffect(() => {
      if (emailRef.current) {
        emailRef.current.focus();
      }
    }, []);

    return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 flex items-center justify-center relative overflow-hidden p-6">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-20 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-cyan-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
      </div>

      <div className="relative backdrop-blur-xl bg-white/10 rounded-3xl shadow-2xl p-8 max-w-md w-full border border-white/20">
        <div className="text-center mb-8">
          <Heart className="w-16 h-16 text-red-500 mx-auto mb-4" fill="currentColor" />
          <h2 className="text-3xl font-bold text-white mb-2">Welcome Back</h2>
          <p className="text-gray-300">Login to continue helping others</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Email
            </label>
            <div className="relative pointer-events-auto">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
              <input
                ref={emailRef}
                type="email"
                required
                value={loginForm.email}
                onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 text-white placeholder-gray-400 pointer-events-auto"
                placeholder="your@email.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Password
            </label>
            <div className="relative pointer-events-auto">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
              <input
                type="password"
                required
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 text-white placeholder-gray-400 pointer-events-auto"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 rounded-xl hover:shadow-lg hover:shadow-purple-500/50 transition-all duration-300 font-semibold disabled:opacity-50"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-gray-300">
            Don't have an account?{' '}
            <button
              onClick={() => setCurrentPage('register')}
              className="text-purple-400 hover:text-purple-300 font-semibold"
            >
              Register
            </button>
          </p>
          <button
            onClick={() => setCurrentPage('landing')}
            className="mt-4 text-gray-400 hover:text-gray-300 text-sm"
          >
            ← Back to home
          </button>
        </div>
      </div>
    </div>
    );
  };

  // Register Page
  const handleRegisterSubmit = useCallback(async (formData) => {
    try {
      const response = await authAPI.register(formData);
      localStorage.setItem('token', response.data.token);
      setCurrentUser(response.data);
      setIsAuthenticated(true);
      setCurrentPage('app');
    } catch (error) {
      console.error('Registration error:', error.response?.data || error.message);
      alert(error.response?.data?.message || error.message || 'Registration failed');
      throw error;
    }
  }, []);

  const RegisterPage = () => <RegisterPageComponent 
    setCurrentPage={setCurrentPage}
    handleRegisterSubmit={handleRegisterSubmit}
  />;

  // Home View (Dashboard)
  const HomeView = () => (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-20 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute top-40 right-20 w-72 h-72 bg-cyan-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse delay-1000"></div>
        <div className="absolute bottom-20 left-1/2 w-72 h-72 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse delay-2000"></div>
      </div>

      {/* Cursor glow */}
      <div 
        className="absolute w-96 h-96 rounded-full pointer-events-none transition-all duration-300 ease-out"
        style={{
        
          background: 'radial-gradient(circle, rgba(139, 92, 246, 0.15) 0%, transparent 70%)',
          filter: 'blur(40px)'
        }}
      />

      {/* Header */}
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
                {currentUser?.alias}
              </p>
              <p className="text-xs text-gray-400 flex items-center gap-1 justify-end">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                Active
              </p>
            </div>
            <button
              onClick={handleLogout}
              className="p-3 hover:bg-white/10 rounded-xl transition-all duration-300 backdrop-blur-sm border border-white/5 group"
            >
              <LogOut className="w-5 h-5 text-gray-300 group-hover:text-red-400 transition-colors" />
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
                helperMode 
                  ? 'bg-gradient-to-br from-green-500 to-emerald-500 shadow-lg shadow-green-500/50' 
                  : 'bg-white/5 border border-white/10'
              }`}>
                <Users className={`w-8 h-8 ${helperMode ? 'text-white' : 'text-gray-400'}`} />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-white mb-1">Helper Mode</h3>
                <p className="text-sm text-gray-300">
                  {helperMode ? '✨ You are available to help others' : 'Turn on to start helping strangers'}
                </p>
              </div>
            </div>
            <button
              onClick={toggleHelperMode}
              className={`relative w-20 h-10 rounded-full transition-all duration-500 ${
                helperMode ? 'bg-gradient-to-r from-green-500 to-emerald-500 shadow-lg shadow-green-500/50' : 'bg-gray-700/50 border border-white/10'
              }`}
            >
              <div className={`absolute top-1 left-1 w-8 h-8 bg-white rounded-full shadow-lg transition-all duration-500 flex items-center justify-center ${
                helperMode ? 'translate-x-10' : ''
              }`}>
                {helperMode ? <Check className="w-4 h-4 text-green-600" /> : <X className="w-4 h-4 text-gray-400" />}
              </div>
            </button>
          </div>

          {helperMode && currentUser?.stats && (
            <div className="mt-6 pt-6 border-t border-white/10">
              <div className="grid grid-cols-3 gap-6">
                <div className="text-center p-4 rounded-2xl bg-gradient-to-br from-green-500/20 to-emerald-500/20 backdrop-blur-sm border border-green-500/30">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <Star className="w-5 h-5 text-green-400 fill-green-400" />
                    <p className="text-3xl font-bold bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">
                      {currentUser.stats.helpsGiven}
                    </p>
                  </div>
                  <p className="text-xs text-gray-300">Helps Given</p>
                </div>
                <div className="text-center p-4 rounded-2xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 backdrop-blur-sm border border-purple-500/30">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <Heart className="w-5 h-5 text-purple-400 fill-purple-400" />
                    <p className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                      {currentUser.stats.gratitudeReceived}
                    </p>
                  </div>
                  <p className="text-xs text-gray-300">Thank Yous</p>
                </div>
                <div className="text-center p-4 rounded-2xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20 backdrop-blur-sm border border-blue-500/30">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <Shield className="w-5 h-5 text-blue-400" />
                    <p className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                      {currentUser.stats.trustLevel}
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
            onClick={() => {
              fetchHelpRequests();
              setView('browseHelp');
            }}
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
                  onClick={() => {
                  setSelectedCategory(cat.name);
                  setView('requestHelp');
            }}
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

        {/* Site Scanner */}
        <button
          onClick={() => setView('siteScanner')}
          className="group relative overflow-hidden backdrop-blur-xl bg-gradient-to-br from-cyan-600/30 to-blue-600/30 rounded-3xl p-8 border border-cyan-500/30 hover:border-cyan-400/50 transition-all duration-500 hover:shadow-2xl hover:shadow-cyan-500/30 hover:scale-[1.02] w-full mb-8 text-left"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/0 to-blue-500/0 group-hover:from-cyan-500/10 group-hover:to-blue-500/10 transition-all duration-500"></div>
          <div className="relative flex items-center gap-4">
            <div className="p-4 bg-white/10 rounded-2xl backdrop-blur-sm group-hover:scale-110 transition-transform duration-300">
              <Search className="w-10 h-10 text-cyan-300" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-white mb-1">Site Security Scanner</h3>
              <p className="text-sm text-cyan-200">Scan any entrepreneur's website for vulnerabilities and security risks</p>
            </div>
          </div>
        </button>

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

  // Browse Help View
  const BrowseHelpView = () => (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 relative overflow-hidden">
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
        <div className="space-y-5">
          {helpRequests.length === 0 ? (
            <div className="text-center py-20">
              <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-xl text-gray-300">No help requests available right now</p>
              <p className="text-gray-400 mt-2">Check back soon!</p>
            </div>
          ) : (
            helpRequests.map((request, idx) => {
              const RequestIcon = request.icon;
              return (
                <div 
                  key={request._id} 
                  className="group backdrop-blur-xl bg-white/10 rounded-3xl shadow-2xl p-8 border border-white/20 hover:border-white/30 transition-all duration-500 hover:shadow-2xl hover:scale-[1.02]"
                  style={{ animationDelay: `${idx * 100}ms` }}
                >
                  <div className="flex items-start gap-6">
                    <div className={`relative p-5 rounded-2xl bg-gradient-to-br ${categories.find(c => c.id === request.category)?.gradient} shadow-lg`}>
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
                          <Clock className="w-4 h-4 text-purple-400" />
                          <span>{request.estimatedTime}</span>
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
            })
          )}
        </div>
      </div>
    </div>
  );


  // Active Session View
  const ActiveSessionView = () => {
    const [timeLeft, setTimeLeft] = useState(15);
    const [messages, setMessages] = useState(activeSession?.messages || []);
    const [inputMessage, setInputMessage] = useState('');
    const inputRef = useRef(null);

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

    useEffect(() => {
      if (inputRef.current) {
        inputRef.current.focus();
      }
    }, [activeSession]);

    useEffect(() => {
      if (socket && activeSession) {
        socket.on('receive-message', (message) => {
          setMessages(prev => [...prev, message]);
        });

        return () => socket.off('receive-message');
      }
    }, [socket, activeSession]);

    const sendMessage = async () => {
      if (inputMessage.trim() && activeSession) {
        try {
          const newMessage = {
            sender: currentUser._id,
            senderType: 'helper',
            text: inputMessage,
            timestamp: new Date()
          };

          // Add to local state
          setMessages(prev => [...prev, newMessage]);

          // Send via socket
          if (socket) {
            socket.emit('send-message', {
              sessionId: activeSession._id,
              message: newMessage
            });
          }

          // Save to database
          await sessionsAPI.addMessage(activeSession._id, inputMessage);

          setInputMessage('');
        } catch (error) {
          console.error('Error sending message:', error);
        }
      }
    };

    if (!activeSession) return null;

    const SessionIcon = activeSession.icon;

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
                <div className={`p-3 rounded-2xl bg-gradient-to-br ${categories.find(c => c.id === activeSession.category)?.gradient} shadow-lg`}>
                  <SessionIcon className="w-7 h-7 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">{activeSession.title}</h3>
                  <p className="text-sm text-gray-400">Helping {activeSession.requester?.alias}</p>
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
              {messages.map((msg, idx) => (
                <div 
                  key={idx} 
                  className={`flex ${msg.senderType === 'helper' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-md px-5 py-3 rounded-2xl backdrop-blur-sm ${
                    msg.senderType === 'helper' 
                      ? 'bg-gradient-to-br from-blue-600 to-cyan-600 text-white rounded-br-sm shadow-lg' 
                      : 'bg-white/10 text-gray-200 rounded-bl-sm border border-white/20'
                  }`}>
                    {msg.text}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="backdrop-blur-xl bg-white/10 rounded-3xl shadow-2xl p-5 border border-white/20">
            <div className="flex gap-3 mb-4">
              <input
                ref={inputRef}
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                placeholder="Type your message..."
                className="flex-1 px-5 py-4 bg-white/5 border border-white/20 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-white placeholder-gray-400 backdrop-blur-sm pointer-events-auto"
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
            <div className="backdrop-blur-xl bg-white/10 rounded-3xl shadow-2xl p-8 max-w-md w-full border border-white/20">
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

  // Main render
  return (
    <>
      {currentPage === 'landing' && <LandingPage />}
      {currentPage === 'login' && <LoginPage />}
      {currentPage === 'register' && <RegisterPage />}
      {currentPage === 'app' && (
        <>
          {view === 'home' && <HomeView />}
          {view === "requestHelp" && (
   <RequestHelpView
    key="requestHelpView"
    helpText={helpText}
    setHelpText={setHelpText}
    selectedCategory={selectedCategory}
    botReply={botReply}
    setBotReply={setBotReply}
    setView={setView}
  />
)}

          {view === 'browseHelp' && <BrowseHelpView />}
          {view === 'siteScanner' && <SiteScannerView onBack={() => setView('home')} />}
          {view === 'activeSession' && activeSession && <ActiveSessionView />}
        </>
      )}
    </>
  );
};

export default StrangerHelpNetwork;