// Helpers for the stages of the project form. The stages and sub-stages come
// from the database (useMasters().stages / .substages). Their keys say which
// screen and rules they have: details, planning, tendering, implementation, completion.

// The key of the stage a project is in, from its stored stage
export function currentStageKey(project, stages) {
  return stages.find((s) => s.projectStage && s.projectStage === project.stage)?.key ?? 'planning'
}

export const stageIndex = (stages, key) => stages.findIndex((s) => s.key === key)

// The value a project stores for the stage with this key
export const projectStageOf = (stages, key) => stages.find((s) => s.key === key)?.projectStage

// "2026-27" style financial years from 2015-16 to next year
export function financialYears(today = new Date()) {
  const lastStart = today.getMonth() >= 3 ? today.getFullYear() + 1 : today.getFullYear()
  const years = []
  for (let y = lastStart; y >= 2015; y--) years.push(`${y}-${String((y + 1) % 100).padStart(2, '0')}`)
  return years
}

export const todayIso = () => new Date().toISOString().slice(0, 10)
