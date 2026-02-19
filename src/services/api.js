import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: false,
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      
      const userId = localStorage.getItem('userId');
      if (userId) {
        config.headers['X-User-Id'] = userId;
      }
    }
    
    console.log(`Making ${config.method.toUpperCase()} request to:`, config.url);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    console.log('Response received:', response.status, response.config.url);
    return response;
  },
  (error) => {
    console.error('API Error:', error.config?.url, error.response?.status, error.response?.data);
    
    if (error.response?.status === 401) {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('userId');
      localStorage.removeItem('userName');
      localStorage.removeItem('userEmail');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth endpoints
export const loginUser = (data) => api.post('/api/auth/login', data);
export const registerUser = (data) => api.post('/api/auth/register', data);

// Claim endpoints
export const uploadClaim = (file) => {
  const formData = new FormData();
  formData.append('file', file);
  
  return api.post('/api/v1/claims/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};

export const getUserClaims = () => api.get('/api/v1/claims/user');
export const getClaim = (claimId) => api.get(`/api/v1/claims/${claimId}`);

// Fraud analysis endpoints
export const getFraudAnalysis = (claimId) => {
  if (!claimId || claimId === 'undefined') {
    console.error('Invalid claimId provided to getFraudAnalysis:', claimId);
    return Promise.reject(new Error('Invalid claim ID'));
  }
  return api.get(`/api/fraud-analyses/claim/${claimId}`);
};

export const getUserFraudAnalyses = () => 
  api.get('/api/fraud-analyses/user');

export default api;