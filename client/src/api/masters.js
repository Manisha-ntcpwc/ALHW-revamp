import { api } from './client'

// The choice lists of the portal, from the master tables (mmt_):
// names: fundingCategories, plans, divisions, departments, islandGroups, islands,
//        outcomeTypes, outcomeUnits, criticalities, quarters, titles, roles
// stages: [{ id, key, name, projectStage, stepLabel, stepHint }]
// substages: [{ key, name, notApplicableLabel, stageKey }]
export const getMasters = () => api.get('/masters')
