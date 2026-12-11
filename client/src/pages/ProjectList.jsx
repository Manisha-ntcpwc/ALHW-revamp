import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Edit2, Eye, ListX } from 'lucide-react'
import DataTable from '../components/DataTable'
import { Alert, PageTitle, StatusBadge } from '../components/ui'
import { useProjectStore } from '../stores/useProjectStore'
import { CRITICALITY_TONES, STAGE_TONES, formatCrore, projectStatus } from '../lib/projectStatus'

const STATUS_FILTERS = ['All', 'Active', 'Drop Requested', 'Dropped']

const columns = [
  { key: '_sno', label: 'S.No', sortable: false, noExport: true, render: (row) => <span className="text-ink-faint">{row._idx + 1}</span> },
  {
    key: 'projectCode',
    label: 'Project ID',
    sortable: true,
    render: (row) => (
      <Link to={`/projects/${row.id}`} className="font-medium text-seal underline-offset-2 hover:underline">
        {row.projectCode}
      </Link>
    ),
  },
  {
    key: 'name',
    label: 'Project Name',
    sortable: true,
    render: (row) => (
      <span className="line-clamp-2 max-w-xs text-ink" title={row.name}>
        {row.name}
      </span>
    ),
  },
  { key: 'cost', label: 'Cost (Cr.)', sortable: true, render: (row) => <span className="font-medium text-ink">{formatCrore(row.cost)}</span> },
  { key: 'stage', label: 'Project Stage', sortable: true, render: (row) => <StatusBadge tone={STAGE_TONES[row.stage]}>{row.stage}</StatusBadge> },
  {
    key: 'criticality',
    label: 'Criticality',
    sortable: true,
    render: (row) => <StatusBadge tone={CRITICALITY_TONES[row.criticality]}>{row.criticality}</StatusBadge>,
  },
  { key: 'statusLabel', label: 'Status', sortable: true, render: (row) => <StatusBadge tone={row.statusTone}>{row.statusLabel}</StatusBadge> },
  {
    key: '_action',
    label: 'Action',
    sortable: false,
    noExport: true,
    render: (row) => (
      <Link
        to={`/projects/${row.id}`}
        className="inline-flex rounded p-1 text-ink-dim transition-colors hover:bg-brass/10 hover:text-brass"
        title={row.status === 'Dropped' ? `View ${row.projectCode}` : `Edit ${row.projectCode}`}
        aria-label={row.status === 'Dropped' ? `View ${row.projectCode}` : `Edit ${row.projectCode}`}
      >
        {row.status === 'Dropped' ? <Eye size={14} strokeWidth={1.8} /> : <Edit2 size={14} strokeWidth={1.8} />}
      </Link>
    ),
  },
]

export default function ProjectList() {
  const { projects, loaded, loading, error, fetchProjects } = useProjectStore()
  const [statusFilter, setStatusFilter] = useState('All')

  // Always fetch fresh on opening the list; the store shows the last copy meanwhile
  useEffect(() => {
    fetchProjects({ force: true })
  }, [fetchProjects])

  const rows = useMemo(() => {
    const withStatus = projects.map((p) => {
      const { label, tone } = projectStatus(p)
      return { ...p, statusLabel: label, statusTone: tone }
    })
    return statusFilter === 'All' ? withStatus : withStatus.filter((p) => p.statusLabel === statusFilter)
  }, [projects, statusFilter])

  const statusSlot = (
    <div className="flex h-8 items-center gap-1.5 rounded border border-ink/12 bg-ivory px-2.5">
      <label htmlFor="project-status-filter" className="text-xs font-medium text-ink-faint">
        Status:
      </label>
      <select
        id="project-status-filter"
        value={statusFilter}
        onChange={(e) => setStatusFilter(e.target.value)}
        className="cursor-pointer bg-transparent text-xs font-semibold text-ink focus:outline-none"
      >
        {STATUS_FILTERS.map((s) => (
          <option key={s}>{s}</option>
        ))}
      </select>
    </div>
  )

  const dropRequestsLink = (
    <Link
      to="/projects/drop-requests"
      className="flex h-8 items-center gap-1.5 rounded border border-ink/15 px-3 text-xs font-semibold text-ink transition-colors hover:bg-slate"
    >
      <ListX size={13} strokeWidth={1.8} aria-hidden="true" />
      Drop Requests
    </Link>
  )

  return (
    <section className="p-3 sm:p-5 lg:p-6">
      <PageTitle title="Project List" subtitle="Central Plan Works — All projects under ALHW" />
      <div className="rounded-xl border border-ink/10 bg-ivory p-3 shadow-sm sm:p-5">
        <Alert type="error" className="mb-3">
          {error && `Could not load projects: ${error}`}
        </Alert>
        {!loaded && loading ? (
          <p className="py-8 text-center text-sm text-ink-dim">Loading projects…</p>
        ) : (
          <DataTable title="Project List" columns={columns} data={rows} filterSlot={statusSlot} toolbarActions={dropRequestsLink} />
        )}
      </div>
    </section>
  )
}
