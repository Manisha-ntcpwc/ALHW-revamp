// Dashboard data — mirrors the legacy ALHW reporting structure.
// displayCount = total shown on the summary card (Central Plan + Sagarmala-linked)
// totalProjects = Central Plan sanctioned total used in the donut chart

export const regions = [
  {
    key: 'andaman',
    name: 'Andaman & Nicobar Islands',
    short: 'A&N Islands',
    displayCount: 28,       // Central Plan 23 + Sagarmala-linked 5
    rows: [
      { label: 'Total Sanctioned Projects', major: 16, si: 7, total: 23, cost: 865.23 },
      { label: 'Projects in Progress',      major: 4,  si: 7, total: 11, cost: 439.43 },
      { label: 'Completed Works',           major: 12, si: 0, total: 12, cost: 425.80 },
    ],
    ongoing: 11,
    completed: 12,
    totalProjects: 23,
    totalCost: 865.23,
  },
  {
    key: 'lakshadweep',
    name: 'Lakshadweep Group of Islands',
    short: 'Lakshadweep',
    displayCount: 10,       // Central Plan 5 + Sagarmala-linked 5
    rows: [
      { label: 'Total Sanctioned Projects', major: 5, si: 0, total: 5,  cost: 44.56 },
      { label: 'Projects in Progress',      major: 1, si: 0, total: 1,  cost: 34.56 },
      { label: 'Completed Works',           major: 4, si: 0, total: 4,  cost: 10.00 },
    ],
    ongoing: 1,
    completed: 4,
    totalProjects: 5,
    totalCost: 44.56,
  },
  {
    key: 'sagarmala',
    name: 'Sagarmala Projects',
    short: 'Sagarmala',
    displayCount: 9,
    // Sagarmala is a central-govt scheme — no Major / S&I breakdown
    rows: [
      { label: 'Total Sanctioned Projects', total: 9, cost: 15.37 },
      { label: 'Projects in Progress',      total: 8, cost: 15.10 },
      { label: 'Completed Works',           total: 1, cost: 0.27  },
    ],
    ongoing: 8,
    completed: 1,
    totalProjects: 9,
    totalCost: 15.37,
  },
]

// Total on the summary card = Andaman + Lakshadweep combined
// (Sagarmala projects are already embedded within those regions geographically)
export const totalProjectCount = regions
  .filter((r) => r.key !== 'sagarmala')
  .reduce((sum, r) => sum + r.displayCount, 0)   // 28 + 10 = 38

export const summaryCards = [
  {
    key: 'total',
    label: 'Total – Project Count',
    value: totalProjectCount,
  },
  ...regions.map((r) => ({
    key: r.key,
    label: `${r.name} – Project Count`,
    value: r.displayCount,
  })),
]

export const divisionProjectSplit = regions.map((r) => ({
  name: r.short,
  completed: r.completed,
  ongoing: r.ongoing,
}))

export const divisionCostSplit = regions.map((r) => ({
  name: r.short,
  completed: Number((r.rows.find((row) => row.label === 'Completed Works')?.cost ?? 0).toFixed(2)),
  ongoing:   Number((r.rows.find((row) => row.label === 'Projects in Progress')?.cost ?? 0).toFixed(2)),
}))

export const totalOngoingCompleted = {
  ongoing:   regions.reduce((s, r) => s + r.ongoing,   0),
  completed: regions.reduce((s, r) => s + r.completed, 0),
}

export const totalOngoingCompletedCost = {
  ongoing:   Number(regions.reduce((s, r) => s + (r.rows.find((row) => row.label === 'Projects in Progress')?.cost ?? 0), 0).toFixed(2)),
  completed: Number(regions.reduce((s, r) => s + (r.rows.find((row) => row.label === 'Completed Works')?.cost ?? 0), 0).toFixed(2)),
}
