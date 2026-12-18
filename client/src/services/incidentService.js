import api from './api.js';

export const getIncidents = (params) => api.get('/incidents', {
	params: Object.fromEntries(Object.entries(params).filter(([, value]) => value !== '' && value !== undefined)),
});
export const getIncident = (id) => api.get(`/incidents/${id}`);
export const createIncident = (data) => api.post('/incidents', data);
export const updateIncident = (id, data) => api.put(`/incidents/${id}`, data);
export const updateIncidentStatus = (id, data) => api.patch(`/incidents/${id}/status`, data);
export const assignIncident = (id, assignedTo) => api.patch(`/incidents/${id}/assign`, { assignedTo });
export const deleteIncident = (id) => api.delete(`/incidents/${id}`);
export const addIncidentComment = (id, body) => api.post(`/incidents/${id}/comments`, { body });
export const getEngineers = () => api.get('/incidents/assignees');
export const getDashboardStats = () => api.get('/dashboard/stats');
export const getRecentIncidents = (params) => api.get('/dashboard/recent', { params });
