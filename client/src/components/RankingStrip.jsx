import { motion } from 'framer-motion'
import { regions } from '../data/dashboardData'

function RankingRow({ label, value, pct, share, delay, format }) {
  return (
    <div
      tabIndex={0}
      className="group -mx-2 grid cursor-default grid-cols-[150px_1fr_100px] items-center gap-5 rounded-sm px-2 py-4 outline-none transition-colors hover:bg-seal/5 focus-visible:bg-seal/5"
    >
      <div className="text-sm font-medium text-ink">{label}</div>
      <div className="relative h-7 overflow-hidden rounded-[2px] bg-ink/8">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 1, delay, ease: [0.19, 1, 0.22, 1] }}
          className="h-full transition-[filter] duration-200 group-hover:brightness-110"
          style={{
            background:
              'linear-gradient(90deg, var(--color-brown) 0%, var(--color-brass) 50%, var(--color-brass-light) 100%)',
          }}
        />
        <span className="pointer-events-none absolute inset-0 flex items-center justify-end px-2 text-[11px] font-medium text-seal opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
          {share}% of total
        </span>
      </div>
      <div className="text-right text-sm font-medium tnum text-ink">
        {format ? format(value) : value}
      </div>
    </div>
  )
}

export default function RankingStrip() {
  const maxCount = Math.max(...regions.map((r) => r.totalProjects))
  const maxCost = Math.max(...regions.map((r) => r.totalCost))
  const totalCount = regions.reduce((s, r) => s + r.totalProjects, 0)
  const totalCost = regions.reduce((s, r) => s + r.totalCost, 0)

  return (
    <section className="w-full bg-slate">
      <div className="w-full px-6 py-12 md:px-10 md:py-16 lg:px-20 xl:px-32">
        <div className="mb-10 flex items-start gap-4">
          <div className="mt-1.5 h-10 w-[3px] shrink-0 bg-brass" aria-hidden="true" />
          <div>
            <h2 className="text-2xl font-medium leading-tight text-ink">
              Distribution by division
            </h2>
            <p className="mt-1 text-sm text-ink-dim">
              Projects and sanctioned cost across the three divisions. Bars are to scale —
              hover a row for its share of the total.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-x-16 gap-y-12 md:grid-cols-2">
          <div>
            <div className="mb-3 text-xs font-medium text-ink-dim">By project count</div>
            <div className="divide-y divide-ink/10">
              {regions.map((r, i) => (
                <RankingRow
                  key={r.key}
                  label={r.short}
                  value={r.totalProjects}
                  pct={(r.totalProjects / maxCount) * 100}
                  share={Math.round((r.totalProjects / totalCount) * 100)}
                  delay={0.15 + i * 0.1}
                />
              ))}
            </div>
          </div>

          <div>
            <div className="mb-3 text-xs font-medium text-ink-dim">
              By sanctioned cost (crores)
            </div>
            <div className="divide-y divide-ink/10">
              {regions.map((r, i) => (
                <RankingRow
                  key={r.key}
                  label={r.short}
                  value={r.totalCost}
                  pct={(r.totalCost / maxCost) * 100}
                  share={Math.round((r.totalCost / totalCost) * 100)}
                  delay={0.3 + i * 0.1}
                  format={(v) => v.toFixed(2)}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
