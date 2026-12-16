const { Project, ProjectSubstage } = require('../models')
const { activeSubstages, findStageByValue } = require('./master.service')

// current_stage_id = the stage now in progress
async function updateCurrentStage(projectId, userId, transaction) {
  const project = await Project.findByPk(projectId, { transaction })
  const stage = await findStageByValue(project.stage)
  const masters = await activeSubstages()
  const rows = await ProjectSubstage.findAll({ where: { projectId }, transaction })
  const saved = new Map(rows.map((r) => [r.substageId, r]))

  const stageDone = (stageKey) => {
    const subs = masters.filter((m) => m.stage.key === stageKey)
    return (
      subs.length > 0 &&
      subs.every((m) => {
        const row = saved.get(m.id)
        return Boolean(row && (row.notApplicable || (row.actualStart && row.actualEnd)))
      })
    )
  }

  const completed = Boolean(project.actualCompletionDate) && Number(project.closureCost) > 0
  // Old projects already in implementation have no sub-stage dates
  const oldImplementation = rows.length === 0 && stage?.key === 'implementation'

  let currentStageId = 3
  if (completed || stage?.key === 'completion') currentStageId = 4
  else if (oldImplementation) currentStageId = 3
  else if (!stageDone('planning')) currentStageId = 1
  else if (!stageDone('tendering') || !(Number(project.awardedCost) > 0)) currentStageId = 2

  await project.update({ currentStageId, updatedBy: userId }, { transaction })
}

module.exports = { updateCurrentStage }