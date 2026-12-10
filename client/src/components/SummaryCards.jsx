import { motion } from 'framer-motion'
import { ClipboardList, Map, Waves, Anchor } from 'lucide-react'
import useCountUp from '../hooks/useCountUp'
import { summaryCards } from '../data/dashboardData'

const STYLES = {
  total: {
    icon: ClipboardList,
    color: '#083B5C',
    bg: '#EBF2F7',
  },
  andaman: {
    icon: Map,
    color: '#025A73',
    bg: '#E0F4FA',
  },
  lakshadweep: {
    icon: Waves,
    color: '#125B80',
    bg: '#E3EEF6',
  },
  sagarmala: {
    icon: Anchor,
    color: '#1A6B3A',
    bg: '#E3F2EA',
  },
}

function SummaryCard({ card, index }) {
  const style = STYLES[card.key] ?? STYLES.total
  const Icon = style.icon
  const count = useCountUp(card.value, { duration: 900 })

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.4 }}
      className="flex items-center gap-4 overflow-hidden rounded-lg bg-ivory p-5 shadow-sm ring-1 ring-ink/8 transition-shadow hover:shadow-md"
    >
      <div
        className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg"
        style={{ background: style.bg }}
      >
        <Icon size={26} strokeWidth={1.6} style={{ color: style.color }} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-medium text-ink-dim">{card.label}</p>
        <p
          className="mt-0.5 text-3xl font-bold tnum leading-none"
          style={{ color: style.color }}
        >
          {String(count).padStart(2, '0')}
        </p>
      </div>
    </motion.div>
  )
}

export default function SummaryCards() {
  return (
    <section className="w-full bg-slate">
      <div className="w-full px-4 py-6 md:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {summaryCards.map((card, i) => (
            <SummaryCard key={card.key} card={card} index={i} />
          ))}
        </div>
      </div>
    </section>
  )
}
