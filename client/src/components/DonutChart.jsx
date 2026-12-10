import { useState } from 'react'
import { motion } from 'framer-motion'

const SIZE = 200
const CENTER = SIZE / 2

function Ring({ radius, strokeWidth, segments, delay, onHover, onLeave }) {
  const circumference = 2 * Math.PI * radius
  const total = segments.reduce((s, seg) => s + seg.value, 0) || 1
  const cumulativeStarts = segments.reduce((acc, _, i) => {
    const prev = i === 0 ? 0 : acc[i - 1] + segments[i - 1].value
    return [...acc, prev]
  }, [])

  return (
    <g transform={`rotate(-90 ${CENTER} ${CENTER})`}>
      <circle
        cx={CENTER}
        cy={CENTER}
        r={radius}
        fill="none"
        strokeWidth={strokeWidth}
        className="stroke-ink/8"
      />
      {segments.map((seg, i) => {
        const fraction = seg.value / total
        const length = fraction * circumference
        const offset = circumference - (cumulativeStarts[i] / total) * circumference
        return (
          <motion.circle
            key={i}
            cx={CENTER}
            cy={CENTER}
            r={radius}
            fill="none"
            stroke={seg.color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset - (circumference - length) }}
            transition={{ duration: 1, delay, ease: [0.19, 1, 0.22, 1] }}
            style={{ cursor: 'pointer' }}
            onMouseEnter={() => onHover?.({ label: seg.label, value: seg.value, color: seg.color, format: seg.format })}
            onMouseLeave={() => onLeave?.()}
            whileHover={{ strokeWidth: strokeWidth + 4 }}
          />
        )
      })}
    </g>
  )
}

export default function DonutChart({
  ongoingCount,
  completedCount,
  ongoingCost,
  completedCost,
  totalProjects,
  totalCost,
  delay = 0,
}) {
  const [hovered, setHovered] = useState(null)

  const outerSegments = [
    { value: ongoingCount, color: '#E9C46A', label: 'On-Going', format: (v) => `${v} Projects` },
    { value: completedCount, color: '#2A9D8F', label: 'Completed', format: (v) => `${v} Projects` },
  ]
  const innerSegments = [
    { value: ongoingCost, color: '#F4A261', label: 'On-Going Cost', format: (v) => `₹${v} Cr` },
    { value: completedCost, color: '#457B9D', label: 'Completed Cost', format: (v) => `₹${v} Cr` },
  ]

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:justify-center">
      <div className="relative shrink-0" style={{ width: SIZE, height: SIZE }}>
        <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
          <Ring
            radius={80}
            strokeWidth={16}
            segments={outerSegments}
            delay={delay}
            onHover={setHovered}
            onLeave={() => setHovered(null)}
          />
          <Ring
            radius={58}
            strokeWidth={14}
            segments={innerSegments}
            delay={delay + 0.15}
            onHover={setHovered}
            onLeave={() => setHovered(null)}
          />
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center transition-all duration-200">
          {hovered ? (
            <>
              <span className="text-[10px] font-medium" style={{ color: hovered.color }}>{hovered.label}</span>
              <span className="text-sm font-semibold tnum text-ink">{hovered.format(hovered.value)}</span>
            </>
          ) : (
            <>
              <span className="text-[10px] text-ink-dim">Total</span>
              <span className="text-sm font-semibold tnum text-ink">{totalProjects} Projects</span>
              <span className="text-[11px] tnum text-ink-dim">₹{totalCost} Crores</span>
            </>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-2 text-xs">
        {[...outerSegments, ...innerSegments].map((seg) => (
          <span key={seg.label} className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: seg.color }} />
            <span className="text-ink-dim">{seg.label}</span>
          </span>
        ))}
      </div>
    </div>
  )
}
