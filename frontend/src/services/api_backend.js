import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 seconds timeout
  retry: 3,
  retryDelay: 1000,
});

// Add request interceptor for authentication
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

// Add response interceptor for error handling and retry logic
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const config = error.config;

    // Check if it's a network error or server error
    const isNetworkError = !error.response ||
      error.code === 'ERR_NETWORK' ||
      error.code === 'ECONNREFUSED' ||
      error.code === 'ETIMEDOUT' ||
      error.message?.includes('Network Error') ||
      error.message?.includes('timeout');

    // Retry logic for network errors
    if (isNetworkError && config && !config._retry) {
      config._retry = true;

      // Wait before retrying
      return new Promise(resolve => {
        setTimeout(() => resolve(api(config)), 2000);
      });
    }

    // Enhanced error information
    if (isNetworkError) {
      error.isNetworkError = true;
      error.userMessage = 'Unable to connect to the server. Please check your internet connection and try again.';
    } else if (error.response?.status >= 500) {
      error.userMessage = 'Server error. Please try again later.';
    } else if (error.response?.status === 404) {
      error.userMessage = 'The requested resource was not found.';
    } else if (error.response?.status === 403) {
      error.userMessage = 'You do not have permission to access this resource.';
    }

    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (credentials) => api.post('/auth/login/', credentials),
  logout: () => api.post('/auth/logout/'),
  register: (userData) => api.post('/auth/register/', userData),
  getUsers: () => api.get('/auth/users/'),
  createUser: (userData) => api.post('/auth/users/', userData),
  updateUser: (userId, userData) => api.put(`/auth/users/${userId}/`, userData),
  deleteUser: (userId) => api.delete(`/auth/users/${userId}/`),
};

export const patientsAPI = {
  getAll: () => api.get('/patients/'),
  getById: (id) => api.get(`/patients/${id}/`),
  create: (patientData) => api.post('/patients/', patientData),
  update: (id, patientData) => api.put(`/patients/${id}/`, patientData),
  delete: (id) => api.delete(`/patients/${id}/`),
  predict: (id) => api.post(`/patients/${id}/predict_diabetes/`),
  get: (endpoint) => api.get(endpoint),
};

export const getStats = () => api.get('/stats/');

export const getRecentActivities = () => api.get('/patients/recent-activities/');

export const predictionsAPI = {
  getAll: () => api.get('/patients/predictions/'),
  getById: (id) => api.get(`/patients/predictions/${id}/`),
  predict: (patientData) => api.post('/patients/predictions/predict/', patientData),
};

export default api;
