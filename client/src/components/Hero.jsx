import { motion } from 'framer-motion'
import useCountUp from '../hooks/useCountUp'
import { regions } from '../data/dashboardData'

function Stat({ value, label, note, delay = 0, prefix = '', duration = 1300 }) {
  const count = useCountUp(value, { duration })
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5 }}
      tabIndex={0}
      className="group flex cursor-default flex-col rounded-sm outline-none"
    >
      <div
        className="font-light tnum leading-none text-ink transition-colors group-hover:text-seal group-focus-visible:text-seal"
        style={{ fontSize: 'clamp(3rem, 5.2vw, 5rem)' }}
      >
        {prefix}
        {count.toLocaleString()}
      </div>
      <div className="mt-3 flex items-baseline gap-2 text-sm text-ink-dim">
        <span>{label}</span>
        {note && (
          <span className="translate-y-0.5 text-xs text-seal opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
            {note}
          </span>
        )}
      </div>
    </motion.div>
  )
}

export default function Hero() {
  const total = regions.reduce((s, r) => s + r.totalProjects, 0)
  const ongoing = regions.reduce((s, r) => s + r.ongoing, 0)
  const completed = regions.reduce((s, r) => s + r.completed, 0)
  const totalCr = Math.round(regions.reduce((s, r) => s + r.totalCost, 0))

  return (
    <section className="w-full bg-slate">
      <div className="w-full px-6 py-12 md:px-10 md:py-14 lg:px-20 xl:px-32">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4 md:gap-x-10 lg:gap-x-16">
          <Stat value={total} label="Projects sanctioned" />
          <Stat
            value={ongoing}
            label="In progress"
            note={`${Math.round((ongoing / total) * 100)}% of total`}
            delay={0.1}
          />
          <Stat
            value={completed}
            label="Complete"
            note={`${Math.round((completed / total) * 100)}% of total`}
            delay={0.2}
          />
          <Stat value={totalCr} label="Crores committed" prefix="₹" delay={0.3} duration={1500} />
        </div>
      </div>
    </section>
  )
}
