import { api } from './client'

// The choices of the project form, from the master tables (mmt_):
// { fundingCategories, plans, divisions, departments, islandGroups, islands, outcomeTypes, outcomeUnits }
export const getMasters = () => api.get('/masters')
