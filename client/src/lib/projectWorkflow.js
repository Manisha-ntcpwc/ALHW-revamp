// Stages, sub-stages and choices of the project form, taken from the ALHW
// portal being replaced (editProject.php). Its step "Submit Proposal /
// Clearance / Sanction of Project" is left out on purpose; the activities and
// expected outcomes defined there are entered under Under Implementation.

export const WORKFLOW_STAGES = [
  { key: 'details', number: 0, label: 'Project Details', hint: 'Details & location' },
  { key: 'planning', number: 1, label: 'Prefeasibility / DPR', hint: 'Survey & DPR preparation', stage: 'Under Detailed Study' },
  { key: 'tendering', number: 2, label: 'Tendering / Award', hint: 'Tender & award of contract', stage: 'Under Tendering' },
  { key: 'implementation', number: 3, label: 'Under Implementation', hint: 'Progress, expenditure, outcomes', stage: 'Under Implementation' },
  { key: 'completion', number: 4, label: 'Project Completion', hint: 'Completion date & certificate', stage: 'Project Completed' },
]

// The workflow stage a project is in, from its stored stage
export function currentStageKey(project) {
  return WORKFLOW_STAGES.find((s) => s.stage === project.stage)?.key ?? 'planning'
}

export const stageIndex = (key) => WORKFLOW_STAGES.findIndex((s) => s.key === key)

// Sub-stages of the date tables (planned / revised / actual dates per row)
export const PLANNING_SUBSTAGES = [
  { key: 'prefeasibility', label: 'Pre-feasibility Survey' },
  { key: 'dpr', label: 'DPR Preparation', canBeNotApplicable: true, notApplicableLabel: 'DPR Not Applicable' },
]

export const TENDERING_SUBSTAGES = [
  { key: 'tendering', label: 'Under Tendering' },
  { key: 'award', label: 'Award of Contract' },
]

// The form's choice lists (funding, plan, division, department, island,
// outcome type and unit) come from the master tables: see useMasters().
export const QUARTERS = ['Q1', 'Q2', 'Q3', 'Q4']

// "2026-27" style financial years from 2015-16 to next year
export function financialYears(today = new Date()) {
  const lastStart = today.getMonth() >= 3 ? today.getFullYear() + 1 : today.getFullYear()
  const years = []
  for (let y = lastStart; y >= 2015; y--) years.push(`${y}-${String((y + 1) % 100).padStart(2, '0')}`)
  return years
}

export const todayIso = () => new Date().toISOString().slice(0, 10)
