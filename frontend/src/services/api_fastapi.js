import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_FASTAPI_URL || 'http://localhost:8001';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor for authentication if needed
api.interceptors.request.use(
  (config) => {
    // Add any auth headers if required
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('Prediction API Error:', error);
    return Promise.reject(error);
  }
);

export const predictionAPI = {
  predictDiabetes: (patientData) => api.post('/predict', patientData),
  getShapValues: (patientData) => api.post('/predict', patientData),
};

export default api;
