import axios from 'axios';

const API_BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

const api = axios.create({
  headers: {
    'Content-Type': 'application/json',
  },
});

// Automatically attach JWT token to every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('sms_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Auth API calls
export const authAPI = {
  register: (data) => api.post(`${API_BASE_URL}/api/auth/register`, data),
  login: (data) => api.post(`${API_BASE_URL}/api/auth/login`, data),
  getMe: () => api.get(`${API_BASE_URL}/api/auth/me`),
};

// Student API calls
export const studentAPI = {
  getAll: (params) => api.get(`${API_BASE_URL}/api/students`, { params }),
  getMyProfile: () => api.get(`${API_BASE_URL}/api/students/me`),
  getById: (id) => api.get(`${API_BASE_URL}/api/students/${id}`),
  create: (data) => api.post(`${API_BASE_URL}/api/students`, data),
  update: (id, data) => api.put(`${API_BASE_URL}/api/students/${id}`, data),
  remove: (id) => api.delete(`${API_BASE_URL}/api/students/${id}`),
};

export default api;
