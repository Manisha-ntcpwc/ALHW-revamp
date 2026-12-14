// Stage-wise tabs of the project list (ALHW UI - LIST PAGE sheet).
//
// Values a project has not been given yet (reference number, expected dates,
// awarded / closure cost) show as "—".

const DAY_MS = 24 * 60 * 60 * 1000

export const STAGE_TABS = [
  { key: 'planning', label: 'Project Planning', stage: 'Under Detailed Study' },
  { key: 'tendering', label: 'Under Tendering', stage: 'Under Tendering' },
  { key: 'implementation', label: 'Under Implementation', stage: 'Under Implementation' },
  { key: 'completed', label: 'Completed', stage: 'Project Completed' },
  { key: 'dropped', label: 'Dropped', stage: null },
]

export const tabForKey = (key) => STAGE_TABS.find((t) => t.key === key) ?? STAGE_TABS[0]

// Which tab a project belongs to: dropped projects leave their stage tab
export function tabKeyOf(project) {
  if (project.status === 'Dropped') return 'dropped'
  return STAGE_TABS.find((t) => t.stage === project.stage)?.key ?? 'planning'
}

const num = (v) => (v === null || v === undefined || v === '' ? null : Number(v))

// "On time" or "Delayed by N days", from the target date and progress.
// null when there is no target date to compare with.
export function scheduleStatus(project, today = new Date()) {
  const end = project.targetCompletionDate || project.expectedEndDate
  if (!end) return null
  const due = new Date(`${String(end).slice(0, 10)}T00:00:00`)
  const midnight = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  const late = Math.floor((midnight - due) / DAY_MS)
  if (late > 0 && (num(project.physicalProgress) ?? 0) < 100) {
    return { label: `Delayed by ${late} Day${late === 1 ? '' : 's'}`, delayed: true, days: late }
  }
  return { label: 'On time', delayed: false, days: 0 }
}

/**
 * One table row per project, with every column of every tab as a plain value
 * (so search, sort and export work on them). dropDecisions maps a project id
 * to its approved drop request.
 */
export function toListRow(project, dropDecisions = {}) {
  const schedule = scheduleStatus(project)
  const drop = dropDecisions[project.id]
  const cost = num(project.cost)
  return {
    ...project,
    tabKey: tabKeyOf(project),
    referenceNumber: project.referenceNumber ?? null,
    // The project cost is the estimate; before an awarded cost is entered,
    // projects already in implementation show it as the awarded value
    estimatedCost: cost,
    awardedCost: num(project.awardedCost) ?? (['Under Implementation', 'Project Completed'].includes(project.stage) ? cost : null),
    closureCost: num(project.closureCost),
    division: project.division ?? null,
    plan: project.plan ?? null,
    fundingCategory: project.fundingCategory ?? null,
    islandGroup: project.islandGroup ?? null,
    // Projects entered before the Island field have only the free-text location
    island: project.island ?? project.location ?? null,
    estimatedStartDate: project.expectedStartDate ?? null,
    estimatedEndDate: project.expectedEndDate ?? project.targetCompletionDate ?? null,
    physicalProgress: num(project.physicalProgress),
    financialProgress: num(project.financialProgress),
    scheduleLabel: schedule?.label ?? null,
    scheduleDelayed: schedule?.delayed ?? false,
    delayDays: schedule?.days ?? 0,
    dropReason: drop?.reason ?? project.dropReason ?? null,
    droppedOn: drop?.decidedAt ?? project.droppedOn ?? null,
  }
}
