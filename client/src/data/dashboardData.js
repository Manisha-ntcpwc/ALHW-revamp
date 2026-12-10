// Mock dashboard data — mirrors the legacy ALHW reporting structure.
// Swap for live API data once the server exposes project endpoints.

export const regions = [
  {
    key: 'andaman',
    name: 'Andaman & Nicobar Islands',
    short: 'A&N Islands',
    color: '#2563eb',
    colorSoft: '#dbeafe',
    gradient: ['#3b82f6', '#1d4ed8'],
    rows: [
      { label: 'Total Sanctioned Projects', major: 16, si: 7, total: 23, cost: 865.23 },
      { label: 'Projects in Progress', major: 4, si: 7, total: 11, cost: 439.43 },
      { label: 'Completed Works', major: 12, si: 0, total: 12, cost: 425.8 },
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
    color: '#0d9488',
    colorSoft: '#ccfbf1',
    gradient: ['#2dd4bf', '#0d9488'],
    rows: [
      { label: 'Total Sanctioned Projects', major: 5, si: 0, total: 5, cost: 44.56 },
      { label: 'Projects in Progress', major: 1, si: 0, total: 1, cost: 34.56 },
      { label: 'Completed Works', major: 4, si: 0, total: 4, cost: 10 },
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
    color: '#d97706',
    colorSoft: '#fef3c7',
    gradient: ['#fbbf24', '#d97706'],
    rows: [
      { label: 'Total Sanctioned Projects', total: 9, cost: 15.37 },
      { label: 'Projects in Progress', total: 8, cost: 15.1 },
      { label: 'Completed Works', total: 1, cost: 0.27 },
    ],
    ongoing: 8,
    completed: 1,
    totalProjects: 9,
    totalCost: 15.37,
  },
]

export const totalProjectCount = regions.reduce((sum, r) => sum + r.totalProjects, 0)

export const summaryCards = [
  {
    key: 'total',
    label: 'Total Project Count',
    value: totalProjectCount,
    gradient: ['#6366f1', '#4338ca'],
    icon: 'layers',
  },
  ...regions.map((r) => ({
    key: r.key,
    label: `${r.short} – Project Count`,
    value: r.totalProjects,
    gradient: r.gradient,
    icon: r.key === 'andaman' ? 'map' : r.key === 'lakshadweep' ? 'waves' : 'anchor',
  })),
]

export const divisionProjectSplit = regions.map((r) => ({
  name: r.short,
  completed: r.completed,
  ongoing: r.ongoing,
  color: r.color,
}))

export const divisionCostSplit = regions.map((r) => ({
  name: r.short,
  completed: Number((r.rows.find((row) => row.label === 'Completed Works')?.cost ?? 0).toFixed(2)),
  ongoing: Number((r.rows.find((row) => row.label === 'Projects in Progress')?.cost ?? 0).toFixed(2)),
  color: r.color,
}))

export const totalOngoingCompleted = {
  ongoing: regions.reduce((s, r) => s + r.ongoing, 0),
  completed: regions.reduce((s, r) => s + r.completed, 0),
}

export const totalOngoingCompletedCost = {
  ongoing: Number(regions.reduce((s, r) => s + (r.rows.find((row) => row.label === 'Projects in Progress')?.cost ?? 0), 0).toFixed(2)),
  completed: Number(regions.reduce((s, r) => s + (r.rows.find((row) => row.label === 'Completed Works')?.cost ?? 0), 0).toFixed(2)),
}
