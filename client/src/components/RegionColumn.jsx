import { motion } from 'framer-motion'

export default function RegionColumn({ region, index = 0 }) {
  const completedPct = (region.completed / region.totalProjects) * 100
  const ongoingPct = (region.ongoing / region.totalProjects) * 100
  const breakdown = region.rows.find((r) => r.major !== undefined)
  const completedCost = region.rows.find((r) => r.label === 'Completed Works')?.cost ?? 0
  const ongoingCost = region.rows.find((r) => r.label === 'Projects in Progress')?.cost ?? 0

  return (
    <div className="flex flex-col">
      <h3 className="text-lg font-medium leading-tight text-ink">{region.name}</h3>

      <div className="mt-6 flex items-baseline border-b border-ink/10 pb-5">
        <div>
          <div
            className="font-light tnum leading-none text-ink"
            style={{ fontSize: '3.25rem' }}
          >
            {region.totalProjects}
          </div>
          <div className="mt-2 text-xs text-ink-dim">projects</div>
        </div>
        <div className="ml-auto text-right">
          <div className="text-xl font-medium tnum leading-none text-ink">
            ₹{region.totalCost.toLocaleString()}
          </div>
          <div className="mt-2 text-xs text-ink-dim">crores</div>
        </div>
      </div>

      <div tabIndex={0} className="group rounded-sm outline-none">
        <div className="flex h-[6px] overflow-hidden rounded-full bg-ink/8 transition-all duration-200 group-hover:h-[9px] group-focus-visible:h-[9px]">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${completedPct}%` }}
            transition={{ duration: 1, delay: 0.4 + index * 0.08, ease: [0.19, 1, 0.22, 1] }}
            className="h-full bg-sea"
          />
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${ongoingPct}%` }}
            transition={{ duration: 1, delay: 0.55 + index * 0.08, ease: [0.19, 1, 0.22, 1] }}
            className="h-full bg-brass"
          />
        </div>
        <div className="mt-3 flex items-center justify-between text-xs">
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-sea" />
            <span className="tnum font-medium text-ink">{region.completed}</span>
            <span className="text-ink-dim">complete</span>
            <span className="tnum text-seal opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
              · {Math.round(completedPct)}%
            </span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="tnum text-seal opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
              {Math.round(ongoingPct)}% ·
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-brass" />
            <span className="tnum font-medium text-ink">{region.ongoing}</span>
            <span className="text-ink-dim">in progress</span>
          </span>
        </div>
      </div>

      <dl className="mt-8 space-y-3 text-sm">
        <div className="flex items-baseline justify-between">
          <dt className="text-ink-dim">Major works</dt>
          <dd className="tnum font-medium text-ink">
            {breakdown ? breakdown.major : <span className="text-ink-faint">—</span>}
          </dd>
        </div>
        <div className="flex items-baseline justify-between">
          <dt className="text-ink-dim">S&amp;I consultancy</dt>
          <dd className="tnum font-medium text-ink">
            {breakdown ? breakdown.si : <span className="text-ink-faint">—</span>}
          </dd>
        </div>
        <div className="my-3 h-px bg-ink/10" />
        <div className="flex items-baseline justify-between">
          <dt className="text-ink-dim">In progress cost</dt>
          <dd className="tnum font-medium text-ink">
            ₹{ongoingCost} <span className="font-normal text-ink-faint">cr</span>
          </dd>
        </div>
        <div className="flex items-baseline justify-between">
          <dt className="text-ink-dim">Completed cost</dt>
          <dd className="tnum font-medium text-ink">
            ₹{completedCost} <span className="font-normal text-ink-faint">cr</span>
          </dd>
        </div>
      </dl>
    </div>
  )
}
