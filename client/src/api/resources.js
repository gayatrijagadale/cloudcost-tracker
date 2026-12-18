import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api' });

export const getResources = (params) => api.get('/resources', { params }).then((r) => r.data);
export const getSummary = () => api.get('/resources/summary').then((r) => r.data);
export const createResource = (data) => api.post('/resources', data).then((r) => r.data);
export const updateResource = (id, data) => api.put(`/resources/${id}`, data).then((r) => r.data);
export const deleteResource = (id) => api.delete(`/resources/${id}`);

// Turns any API/network error into a readable message.
export const errorMessage = (err) =>
  err.response?.data?.errors?.join(', ') ||
  err.response?.data?.message ||
  'Cannot reach the server. Is the backend running?';
