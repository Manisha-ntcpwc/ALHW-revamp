const { MASTERS } = require('../models')
const { activeStages, activeSubstages, activeRoleNames } = require('../services/master.service')

// GET /api/masters: the choices of the project form, from the master tables
// (mmt_), in use only, in their sort order. Each list is of names, except
// stages and substages, which the project form needs in full.
exports.listMasters = async (req, res) => {
  const lists = Promise.all(
    Object.entries(MASTERS).map(async ([key, Model]) => {
      const rows = await Model.findAll({
        where: { status: true },
        attributes: ['name'],
        order: [['sortOrder', 'ASC'], ['name', 'ASC']],
      })
      return [key, rows.map((r) => r.name)]
    })
  )
  const [entries, stages, substages, roles] = await Promise.all([lists, activeStages(), activeSubstages(), activeRoleNames()])
  res.json({
    ...Object.fromEntries(entries),
    roles,
    stages: stages.map(({ id, key, name, projectStage, stepLabel, stepHint }) => ({ id, key, name, projectStage, stepLabel, stepHint })),
    substages: substages.map(({ key, name, notApplicableLabel, stage }) => ({ key, name, notApplicableLabel, stageKey: stage.key })),
  })
}
