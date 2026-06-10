import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle response errors globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  getMe: () => api.get('/auth/me'),
  logout: () => api.post('/auth/logout')
};

// Help Requests API
export const helpRequestsAPI = {
  create: (data) => api.post('/help-requests', data),
  getAll: (params) => api.get('/help-requests', { params }),
  getOne: (id) => api.get(`/help-requests/${id}`),
  accept: (id) => api.put(`/help-requests/${id}/accept`),
  complete: (id) => api.put(`/help-requests/${id}/complete`),
  cancel: (id) => api.delete(`/help-requests/${id}`)
};

// Sessions API
export const sessionsAPI = {
  create: (helpRequestId) => api.post('/sessions', { helpRequestId }),
  getActive: () => api.get('/sessions/active'),
  addMessage: (id, text) => api.post(`/sessions/${id}/messages`, { text }),
  complete: (id, data) => api.put(`/sessions/${id}/complete`, data),
  panicExit: (id) => api.put(`/sessions/${id}/panic-exit`)
};

// Users API
export const usersAPI = {
  updateProfile: (data) => api.put('/users/profile', data),
  toggleHelperMode: () => api.put('/users/helper-mode'),
  getStats: () => api.get('/users/stats')
};

export default api;
