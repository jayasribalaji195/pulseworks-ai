import { request } from './api.js';

export const signup = (payload) => request('/auth/signup', { method: 'POST', body: payload });
export const login = (payload) => request('/auth/login', { method: 'POST', body: payload });
export const logout = () => request('/auth/logout', { method: 'POST' });
export const me = () => request('/auth/me');
