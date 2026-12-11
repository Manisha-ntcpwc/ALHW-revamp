import { api } from './client'

export const listUsers = () => api.get('/users')
export const createUser = (form) => api.post('/users', form)
export const updateUser = (id, form) => api.put(`/users/${id}`, form)
export const setUserStatus = (id, active) => api.patch(`/users/${id}/status`, { active })
export const sendResetLink = (id) => api.post(`/users/${id}/reset-link`)
