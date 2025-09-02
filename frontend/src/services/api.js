import axios from 'axios';
import toast from 'react-hot-toast';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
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

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    
    const message = error.response?.data?.message || 'An error occurred';
    if (error.response?.status >= 400) {
      toast.error(message);
    }
    
    return Promise.reject(error);
  }
);

// API service methods
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  signup: (userData) => api.post('/auth/signup', userData),
  verifyEmail: (token) => api.post('/auth/verify-email', { token }),
  getCurrentUser: () => api.get('/auth/me')
};

export const caseAPI = {
  lookup: (caseNumber, verificationData) => 
    api.post('/cases/lookup', { caseNumber, verificationData }),
  getMyCases: () => api.get('/cases/my-cases'),
  getCase: (caseNumber) => api.get(`/cases/${caseNumber}`)
};

export const adminAPI = {
  getLeads: (params) => api.get('/admin/leads', { params }),
  importLeads: (formData) => api.post('/admin/leads/import', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  addLeadNote: (leadId, content) => api.post(`/admin/leads/${leadId}/notes`, { content }),
  getCampaignLeads: (params) => api.get('/admin/campaign/leads', { params }),
  createVoicemailCampaign: (data) => api.post('/admin/campaign/voicemail', data),
  getDocuments: () => api.get('/admin/documents'),
  createDocument: (data) => api.post('/admin/documents', data),
  generateDocument: (docId, data) => api.post(`/admin/documents/${docId}/generate`, data),
  getAnalytics: () => api.get('/admin/analytics')
};

export const uploadAPI = {
  uploadFile: (formData) => api.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  downloadFile: (fileId) => api.get(`/upload/${fileId}`, {
    responseType: 'blob'
  })
};

export default api;