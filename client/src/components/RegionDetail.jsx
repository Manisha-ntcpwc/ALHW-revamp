import { LayoutGrid } from 'lucide-react'
import DonutChart from './DonutChart'

const ROW_BADGE = {
  'Total Sanctioned Projects': 'bg-seal/15 text-seal',
  'Projects in Progress':      'bg-brass/15 text-brass',
  'Completed Works':           'bg-sea/15 text-sea',
}

function Badge({ children, className }) {
  return (
    <span className={`inline-flex min-w-[2.75rem] justify-center rounded-sm px-2 py-1 text-xs font-semibold tnum ${className}`}>
      {children}
    </span>
  )
}

function FullTable({ rows }) {
  return (
    <table className="w-full min-w-[560px] border-collapse text-sm">
      <thead>
        <tr
          className="text-left text-xs font-medium uppercase tracking-wide text-cream"
          style={{ background: 'linear-gradient(90deg, var(--color-brown) 0%, var(--color-brown-deep) 100%)' }}
        >
          <th className="px-4 py-3 font-medium">Central Plan Works</th>
          <th className="px-4 py-3 font-medium">Major Projects</th>
          <th className="px-4 py-3 font-medium">S&amp;I Consultancy</th>
          <th className="px-4 py-3 font-medium text-center">Total Projects</th>
          <th className="px-4 py-3 font-medium text-center">Total Sanctioned Cost (Crores)</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-ink/8">
        {rows.map((row) => (
          <tr key={row.label} className="even:bg-slate/40">
            <td className="px-4 py-3 font-medium text-ink">{row.label}</td>
            <td className="px-4 py-3 tnum text-ink-dim">{row.major}</td>
            <td className="px-4 py-3 tnum text-ink-dim">{row.si}</td>
            <td className="px-4 py-3 text-center">
              <Badge className={ROW_BADGE[row.label]}>{row.total}</Badge>
            </td>
            <td className="px-4 py-3 text-center">
              <Badge className={ROW_BADGE[row.label]}>{row.cost}</Badge>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function SagarmalaTable({ rows }) {
  return (
    <table className="w-full min-w-[380px] border-collapse text-sm">
      <thead>
        <tr
          className="text-left text-xs font-medium uppercase tracking-wide text-cream"
          style={{ background: 'linear-gradient(90deg, var(--color-brown) 0%, var(--color-brown-deep) 100%)' }}
        >
          <th className="px-4 py-3 font-medium">Central Plan Works</th>
          <th className="px-4 py-3 font-medium text-center">Total Projects</th>
          <th className="px-4 py-3 font-medium text-center">Total Sanctioned Cost (Crores)</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-ink/8">
        {rows.map((row) => (
          <tr key={row.label} className="even:bg-slate/40">
            <td className="px-4 py-3 font-medium text-ink">{row.label}</td>
            <td className="px-4 py-3 text-center">
              <Badge className={ROW_BADGE[row.label]}>{row.total}</Badge>
            </td>
            <td className="px-4 py-3 text-center">
              <Badge className={ROW_BADGE[row.label]}>{row.cost}</Badge>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export default function RegionDetail({ region, index = 0 }) {
  const isSagarmala   = region.key === 'sagarmala'
  const ongoingCost   = region.rows.find((r) => r.label === 'Projects in Progress')?.cost ?? 0
  const completedCost = region.rows.find((r) => r.label === 'Completed Works')?.cost ?? 0

  return (
    <div className="overflow-hidden rounded-md border border-ink/10 bg-ivory">
      <div className="flex items-center gap-3 border-b border-ink/10 bg-ivory px-5 py-3.5 text-ink">
        <LayoutGrid size={16} strokeWidth={1.8} className="text-brass" aria-hidden="true" />
        <h3 className="text-base font-medium">{region.name}</h3>
        {isSagarmala && (
          <span className="ml-auto rounded-full bg-brass/10 px-2.5 py-0.5 text-[11px] font-medium text-brass">
            Central Govt. Scheme
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 divide-y divide-ink/10 lg:grid-cols-[2fr_1fr] lg:divide-x lg:divide-y-0">
        <div className="overflow-x-auto">
          {isSagarmala
            ? <SagarmalaTable rows={region.rows} />
            : <FullTable rows={region.rows} />}
        </div>

        <div className="flex items-center justify-center px-4 py-8">
          <DonutChart
            ongoingCount={region.ongoing}
            completedCount={region.completed}
            ongoingCost={ongoingCost}
            completedCost={completedCost}
            totalProjects={region.totalProjects}
            totalCost={region.totalCost}
            delay={0.2 + index * 0.1}
          />
        </div>
      </div>
    </div>
  )
}
