import { Eye, Edit2 } from 'lucide-react'
import DataTable from '../components/DataTable'
import { projects } from '../data/projectData'

const CRITICALITY_STYLES = {
  'Project Completed': 'bg-sea/15 text-sea',
  'High Critical':     'bg-red-500/15 text-red-600',
  'Not Available':     'bg-ink/10 text-ink-faint',
}

const STAGE_STYLES = {
  'Project Completed':    'bg-sea/15 text-sea',
  'Under Implementation': 'bg-seal/15 text-seal',
}

const columns = [
  { key: '_sno',       label: 'S.No',       sortable: false, noExport: true,
    render: (row) => <span className="text-ink-faint">{row._idx + 1}</span> },
  { key: 'projectId',  label: 'Project ID',  sortable: true,
    render: (row) => (
      <button
        onClick={() => alert(`View project: ${row.projectId}`)}
        className="font-medium text-seal underline-offset-2 hover:underline"
      >
        {row.projectId}
      </button>
    )
  },
  { key: 'name',       label: 'Project Name', sortable: true,
    render: (row) => (
      <span className="line-clamp-2 max-w-xs text-ink" title={row.name}>{row.name}</span>
    )
  },
  { key: 'cost',       label: 'Cost (Cr.)',   sortable: true,
    render: (row) => <span className="font-medium text-ink">₹{row.cost.toFixed(2)}</span> },
  { key: 'stage',      label: 'Project Stage', sortable: true,
    render: (row) => (
      <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
        STAGE_STYLES[row.stage] ?? 'bg-ink/10 text-ink-faint'
      }`}>
        {row.stage}
      </span>
    )
  },
  { key: 'criticality', label: 'Criticality', sortable: true,
    render: (row) => (
      <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
        CRITICALITY_STYLES[row.criticality] ?? 'bg-ink/10 text-ink-faint'
      }`}>
        {row.criticality}
      </span>
    )
  },
  { key: '_action', label: 'Action', sortable: false, noExport: true,
    render: (row) => (
      <div className="flex items-center gap-1">
        <button
          onClick={() => alert(`View: ${row.projectId}`)}
          className="rounded p-1 text-ink-dim transition-colors hover:bg-seal/10 hover:text-seal"
          title="View"
        >
          <Eye size={14} strokeWidth={1.8} />
        </button>
        <button
          onClick={() => alert(`Edit: ${row.projectId}`)}
          className="rounded p-1 text-ink-dim transition-colors hover:bg-brass/10 hover:text-brass-dark"
          title="Edit"
        >
          <Edit2 size={14} strokeWidth={1.8} />
        </button>
      </div>
    )
  },
]

export default function ProjectList() {
  return (
    <section className="p-3 sm:p-5 lg:p-6">
      <div className="mb-5">
        <h2 className="text-xl font-semibold text-ink">Project List</h2>
        <p className="text-sm text-ink-dim">Central Plan Works — All projects under ALHW</p>
      </div>
      <div className="rounded-xl border border-ink/10 bg-ivory p-3 shadow-sm sm:p-5">
        <DataTable
          title="Project List"
          columns={columns}
          data={projects}
        />
      </div>
    </section>
  )
}
