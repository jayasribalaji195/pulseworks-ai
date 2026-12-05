import { request } from './api.js';

export const listTasks = (params = {}) => {
  const qs = new URLSearchParams(params).toString();
  return request(`/tasks${qs ? `?${qs}` : ''}`);
};
export const getTask = (id) => request(`/tasks/${id}`);
export const createTask = (payload) => request('/tasks', { method: 'POST', body: payload });
export const updateTask = (id, payload) => request(`/tasks/${id}`, { method: 'PATCH', body: payload });
export const deleteTask = (id) => request(`/tasks/${id}`, { method: 'DELETE' });

export const uploadAttachment = (id, file) => {
  const formData = new FormData();
  formData.append('file', file);
  return request(`/tasks/${id}/attachments`, { method: 'POST', formData });
};
export const deleteAttachment = (id, attId) => request(`/tasks/${id}/attachments/${attId}`, { method: 'DELETE' });

export const summarizeTask = (id) => request(`/tasks/${id}/summarize`, { method: 'POST' });
export const askTask = (id, question) => request(`/tasks/${id}/ask`, { method: 'POST', body: { question } });

export const listActivity = () => request('/activity');
export const listUsers = (page = 1) => request(`/admin/users?page=${page}`);
