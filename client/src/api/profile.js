import { api } from './client'

export const getProfile = () => api.get('/profile')
export const updateProfile = (changes) => api.patch('/profile', changes)
export const changePassword = ({ currentPassword, newPassword }) =>
  api.post('/profile/password', { currentPassword, newPassword })
