import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const authAPI = {
  register: async (username, password) => {
    const { data } = await api.post('/auth/register', { username, password });
    return data;
  },

  login: async (username, password) => {
    const { data } = await api.post('/auth/login', { username, password });
    return data;
  },

  createInstance: async (name) => {
    const { data } = await api.post('/auth/instances', { name });
    return data;
  },

  getInstances: async () => {
    const { data } = await api.get('/auth/instances');
    return data;
  },

  deleteInstance: async (instanceId) => {
    const { data } = await api.delete(`/auth/instances/${instanceId}`);
    return data;
  },
};

// Control API
export const controlAPI = {
  start: async (instanceId) => {
    const { data } = await api.post(`/control/${instanceId}/start`);
    return data;
  },

  stop: async (instanceId) => {
    const { data } = await api.post(`/control/${instanceId}/stop`);
    return data;
  },

  getStatus: async (instanceId) => {
    const { data } = await api.get(`/control/${instanceId}/status`);
    return data;
  },
};

// Items API
export const itemsAPI = {
  getItems: async (instanceId) => {
    const { data } = await api.get(`/items/${instanceId}`);
    return data;
  },

  addItem: async (instanceId, item) => {
    const { data } = await api.post(`/items/${instanceId}`, { item });
    return data;
  },

  updateItem: async (instanceId, itemId, updates) => {
    const { data } = await api.patch(`/items/${instanceId}/${itemId}`, { updates });
    return data;
  },

  deleteItem: async (instanceId, itemId) => {
    const { data } = await api.delete(`/items/${instanceId}/${itemId}`);
    return data;
  },
};

// Config API
export const configAPI = {
  getConfig: async (instanceId) => {
    const { data } = await api.get(`/config/${instanceId}`);
    return data;
  },

  updateConfig: async (instanceId, config) => {
    const { data } = await api.patch(`/config/${instanceId}`, { config });
    return data;
  },
};

export default api;
