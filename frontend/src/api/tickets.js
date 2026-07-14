import apiClient from './apiClient';

export const registerRequest = (name, email, password) =>
  apiClient.post('/auth/register', { name, email, password }).then((res) => res.data);

export const loginRequest = (email, password) =>
  apiClient.post('/auth/login', { email, password }).then((res) => res.data);

export const logoutRequest = () => apiClient.post('/auth/logout').then((res) => res.data);

export const meRequest = () => apiClient.get('/auth/me').then((res) => res.data);

export const fetchTickets = (page = 1, limit = 10) =>
  apiClient.get('/tickets', { params: { page, limit } }).then((res) => res.data);

export const createTicket = (payload) =>
  apiClient.post('/tickets', payload).then((res) => res.data);

export const updateTicketStatus = (id, status) =>
  apiClient.put(`/tickets/${id}`, { status }).then((res) => res.data);

export const assignTicket = (id, assignedTo) =>
  apiClient.put(`/tickets/${id}/assign`, { assignedTo }).then((res) => res.data);

export const fetchAssignableUsers = () =>
  apiClient.get('/users', { params: { role: 'Admin' } }).then((res) => res.data);
