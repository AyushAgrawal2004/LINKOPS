import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const authService = {
  register: async (payload) => {
    const { data } = await api.post('/api/auth/register', payload);
    return data;
  },
  login: async (payload) => {
    const { data } = await api.post('/api/auth/login', payload);
    return data;
  },
  logout: async () => {
    const { data } = await api.post('/api/auth/logout');
    return data;
  },
  getMe: async () => {
    const { data } = await api.get('/api/auth/me');
    return data;
  },
  updateProfile: async (payload) => {
    const { data } = await api.put('/api/auth/profile', payload);
    return data;
  },
};

export const urlService = {
  createUrl: async (originalUrl) => {
    const { data } = await api.post('/api/urls', { originalUrl });
    return data;
  },
  getUrls: async () => {
    const { data } = await api.get('/api/urls');
    return data;
  },
  getStats: async () => {
    const { data } = await api.get('/api/urls/stats');
    return data;
  },
  deleteUrl: async (id) => {
    const { data } = await api.delete(`/api/urls/${id}`);
    return data;
  },
};

export default api;
