import { api } from './client'

// The choice lists of the portal, from the master tables (mmt_):
// names: fundingCategories, plans, divisions, departments, islandGroups, islands,
//        outcomeTypes, outcomeUnits, criticalities, quarters, titles, userRoles
// stages: [{ id, key, name, projectStage, stepLabel, stepHint }]
// substages: [{ key, name, notApplicableLabel, stageKey }]
export const getMasters = () => api.get('/masters')

// Master Management page: every row of one master, including switched-off ones
export const listMaster = (type) => api.get(`/masters/${type}`)
export const createMaster = (type, body) => api.post(`/masters/${type}`, body)
export const updateMaster = (type, id, body) => api.put(`/masters/${type}/${id}`, body)