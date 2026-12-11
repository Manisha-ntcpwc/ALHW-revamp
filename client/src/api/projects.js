import { api } from './client'

export const listProjects = () => api.get('/projects')
export const getProject = (id) => api.get(`/projects/${id}`)
export const updateProject = (id, changes) => api.put(`/projects/${id}`, changes)

export const raiseDropRequest = (projectId, reason) => api.post(`/projects/${projectId}/drop-requests`, { reason })

export function listDropRequests({ status, projectId } = {}) {
  const params = new URLSearchParams()
  if (status) params.set('status', status)
  if (projectId) params.set('projectId', projectId)
  const query = params.toString()
  return api.get(`/projects/drop-requests${query ? `?${query}` : ''}`)
}

export const decideDropRequest = (requestId, { decision, remarks }) =>
  api.post(`/projects/drop-requests/${requestId}/decision`, { decision, remarks })
