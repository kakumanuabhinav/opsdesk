import api from './api.js';

export const getCurrentUser = () => api.get('/auth/me');
export const login = (credentials) => api.post('/auth/login', credentials);
export const register = (details) => api.post('/auth/register', details);
export const logout = () => api.post('/auth/logout');
