import { api } from './client'

// The choices of the project form, from the master tables (mmt_):
// { fundingCategories, plans, divisions, departments, islandGroups, islands, outcomeTypes, outcomeUnits }
export const getMasters = () => api.get('/masters')

// Master Management page: every row of one master, including switched-off ones
export const listMaster = (type) => api.get(`/masters/${type}`)
export const createMaster = (type, body) => api.post(`/masters/${type}`, body)
export const updateMaster = (type, id, body) => api.put(`/masters/${type}/${id}`, body)