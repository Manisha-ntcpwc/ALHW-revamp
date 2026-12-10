import { useState } from 'react'
import { PieChart, TrendingUp } from 'lucide-react'
import { regions } from '../data/dashboardData'

// ── Colours ────────────────────────────────────────────────────
const DIVISION_COLORS = {
  andaman:     '#083B5C',
  lakshadweep: '#125B80',
  sagarmala:   '#1A6B3A',
}
const COLOR_COMPLETED = '#2A9D8F'
const COLOR_ONGOING   = '#E9C46A'

// ── Division Donut ─────────────────────────────────────────────
const R      = 70
const CX     = 100
const CY     = 100
const CIRC   = 2 * Math.PI * R
const STROKE = 22

function DivisionDonut({ values, selectedKey, onSelect }) {
  const [hovered, setHovered] = useState(null)
  const total     = values.reduce((s, v) => s + v.value, 0)
  const starts    = values.reduce((acc, v, i) => {
    acc.push(i === 0 ? 0 : acc[i - 1] + values[i - 1].value)
    return acc
  }, [])
  const activeKey = hovered ?? selectedKey
  const active    = values.find((v) => v.key === activeKey)
  const activePct = active ? Math.round((active.value / total) * 100) : 0

  return (
    <div className="flex items-center gap-6">
      <svg viewBox="0 0 200 200" className="h-44 w-44 shrink-0" aria-hidden="true">
        {values.map((v, i) => {
          const dash      = (v.value / total) * CIRC
          const offset    = CIRC - (starts[i] / total) * CIRC
          const isActive  = v.key === activeKey
          return (
            <circle
              key={v.key}
              cx={CX} cy={CY} r={R}
              fill="none"
              stroke={DIVISION_COLORS[v.key]}
              strokeWidth={isActive ? STROKE + 5 : STROKE}
              strokeLinecap="round"
              strokeDasharray={`${dash} ${CIRC - dash}`}
              strokeDashoffset={offset}
              style={{
                transformOrigin: `${CX}px ${CY}px`,
                transform: 'rotate(-90deg)',
                cursor: 'pointer',
                opacity: isActive ? 1 : 0.55,
                transition: 'stroke-width 0.2s, opacity 0.2s',
              }}
              onClick={() => onSelect(v.key)}
              onMouseEnter={() => setHovered(v.key)}
              onMouseLeave={() => setHovered(null)}
            />
          )
        })}
        <text x={CX} y={CY - 8} textAnchor="middle"
          style={{ fontSize: 24, fontWeight: 700, fill: DIVISION_COLORS[activeKey] || '#083B5C' }}>
          {activePct}%
        </text>
        <text x={CX} y={CY + 10} textAnchor="middle"
          style={{ fontSize: 9, fill: '#567280' }}>
          {active?.name ?? ''}
        </text>
      </svg>

      {/* Legend — beside the donut */}
      <div className="flex flex-col gap-2">
        {values.map((v) => {
          const pct      = Math.round((v.value / total) * 100)
          const isActive = v.key === selectedKey
          return (
            <button
              key={v.key}
              onClick={() => onSelect(v.key)}
              className={`flex items-center gap-2.5 rounded-md px-3 py-2 text-left transition-colors ${
                isActive ? 'bg-ink/6 font-semibold' : 'hover:bg-ink/4'
              }`}
            >
              <span
                className="h-3 w-3 shrink-0 rounded-full"
                style={{ background: DIVISION_COLORS[v.key] }}
              />
              <span className={`text-sm ${isActive ? 'text-ink' : 'text-ink-dim'}`}>{v.name}</span>
              <span
                className="ml-2 text-sm font-bold tnum"
                style={{ color: DIVISION_COLORS[v.key] }}
              >
                {pct}%
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

// ── Bar Chart (plain SVG — no framer-motion on rects) ──────────
const PT  = 30   // padding top
const PB  = 36   // padding bottom
const PL  = 44   // padding left (y-axis labels)
const PR  = 10   // padding right
const SW  = 280  // svg width
const SH  = 200  // svg height
const CW  = SW - PL - PR   // chart width
const CH  = SH - PT - PB   // chart height
const BW  = 70   // bar width
const BG  = 30   // bar gap

function BarChart({ completed, ongoing, unit, animKey }) {
  const maxVal = Math.max(completed, ongoing, 0.001)
  const fmt    = unit === 'crores' ? (v) => v.toFixed(2) : (v) => String(v)

  const bars = [
    { label: 'Completed', value: completed, color: COLOR_COMPLETED },
    { label: 'On-Going',  value: ongoing,   color: COLOR_ONGOING   },
  ]

  const totalBW = bars.length * BW + (bars.length - 1) * BG
  const x0      = PL + (CW - totalBW) / 2

  // Y-axis ticks
  const ticks   = [0, 0.5, 1]

  return (
    <svg
      key={animKey}
      viewBox={`0 0 ${SW} ${SH}`}
      className="w-full max-w-[280px]"
      aria-hidden="true"
    >
      {/* Y grid lines + labels */}
      {ticks.map((t) => {
        const gy  = PT + CH * (1 - t)
        const val = maxVal * t
        return (
          <g key={t}>
            <line x1={PL} y1={gy} x2={SW - PR} y2={gy}
              stroke="#1E3445" strokeOpacity={0.12} strokeWidth={1} />
            <text x={PL - 4} y={gy + 3} textAnchor="end"
              style={{ fontSize: 8, fill: '#567280' }}>
              {unit === 'crores' ? val.toFixed(0) : Math.round(val)}
            </text>
          </g>
        )
      })}

      {/* Baseline */}
      <line x1={PL} y1={PT + CH} x2={SW - PR} y2={PT + CH}
        stroke="#1E3445" strokeOpacity={0.2} strokeWidth={1} />

      {/* Bars */}
      {bars.map((bar, i) => {
        const barH = Math.max((bar.value / maxVal) * CH, 2)
        const bx   = x0 + i * (BW + BG)
        const by   = PT + CH - barH

        return (
          <g key={bar.label}>
            {/* Bar with CSS grow animation via transform */}
            <rect
              x={bx} y={by} width={BW} height={barH}
              rx={3} fill={bar.color}
              style={{
                transformBox: 'fill-box',
                transformOrigin: 'bottom',
                animation: `barGrow 0.65s cubic-bezier(0.19,1,0.22,1) ${i * 0.12}s both`,
              }}
            />
            {/* Value label above bar */}
            <text x={bx + BW / 2} y={by - 5} textAnchor="middle"
              style={{ fontSize: 10, fontWeight: 700, fill: bar.color }}>
              {fmt(bar.value)}
            </text>
            {/* Colour dot + x label */}
            <circle cx={bx + BW / 2 - 14} cy={SH - 10} r={4} fill={bar.color} />
            <text x={bx + BW / 2 - 6} y={SH - 7} textAnchor="start"
              style={{ fontSize: 9, fill: '#4A6880' }}>
              {bar.label}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

// ── Analysis Panel ─────────────────────────────────────────────
function AnalysisPanel({ title, subtitle, values, selectedKey, onSelect, completed, ongoing, unit }) {
  return (
    <div className="overflow-hidden rounded-md border border-ink/10 bg-ivory">
      <div
        className="flex items-center gap-3 px-5 py-3.5 text-cream"
        style={{ background: 'linear-gradient(90deg, var(--color-brown) 0%, var(--color-brown-deep) 100%)' }}
      >
        <PieChart size={15} strokeWidth={1.8} />
        <div>
          <div className="text-sm font-semibold uppercase tracking-wide">{title}</div>
          {subtitle && <div className="text-[11px] text-cream-dim">{subtitle}</div>}
        </div>
      </div>

      <div className="grid grid-cols-1 divide-y divide-ink/10 md:grid-cols-2 md:divide-x md:divide-y-0">
        <div className="flex items-center justify-center px-6 py-8">
          <DivisionDonut values={values} selectedKey={selectedKey} onSelect={onSelect} />
        </div>

        <div className="flex flex-col items-center justify-center gap-2 px-6 py-8">
          <p className="text-xs font-medium text-ink-dim">
            {values.find((v) => v.key === selectedKey)?.name}
          </p>
          <BarChart
            completed={completed}
            ongoing={ongoing}
            unit={unit}
            animKey={`${selectedKey}-${unit}`}
          />
        </div>
      </div>
    </div>
  )
}

// ── Main export ────────────────────────────────────────────────
export default function DivisionAnalysis() {
  const [selectedKey, setSelectedKey] = useState('andaman')
  const sel = regions.find((r) => r.key === selectedKey) ?? regions[0]

  const countValues = regions.map((r) => ({ key: r.key, name: r.short, value: r.totalProjects }))
  const costValues  = regions.map((r) => ({ key: r.key, name: r.short, value: r.totalCost }))

  const selCompleted     = sel.rows.find((r) => r.label === 'Completed Works')?.total      ?? 0
  const selOngoing       = sel.rows.find((r) => r.label === 'Projects in Progress')?.total  ?? 0
  const selCompletedCost = sel.rows.find((r) => r.label === 'Completed Works')?.cost        ?? 0
  const selOngoingCost   = sel.rows.find((r) => r.label === 'Projects in Progress')?.cost   ?? 0

  return (
    <section className="w-full bg-slate">
      {/* CSS keyframe for bar grow animation */}
      <style>{`
        @keyframes barGrow {
          from { transform: scaleY(0); }
          to   { transform: scaleY(1); }
        }
      `}</style>

      <div className="w-full space-y-6 px-4 py-10 md:px-6 lg:px-8">
        <div className="flex items-start gap-4">
          <div className="mt-1.5 h-9 w-[3px] shrink-0 bg-brass" aria-hidden="true" />
          <div>
            <h2 className="text-xl font-medium text-ink">Division-wise Analysis</h2>
            <p className="mt-0.5 text-sm text-ink-dim">
              Click a division to compare its on-going vs completed data.
            </p>
          </div>
          <TrendingUp size={18} strokeWidth={1.6} className="ml-auto mt-0.5 text-ink-faint" />
        </div>

        <AnalysisPanel
          title="No of Projects (On-Going / Completed) Based on Division"
          subtitle="Project count share by division"
          values={countValues}
          selectedKey={selectedKey}
          onSelect={setSelectedKey}
          completed={selCompleted}
          ongoing={selOngoing}
          unit="count"
        />

        <AnalysisPanel
          title="Project Cost (On-Going / Completed) Based on Division"
          subtitle="Sanctioned cost share by division (₹ Crores)"
          values={costValues}
          selectedKey={selectedKey}
          onSelect={setSelectedKey}
          completed={selCompletedCost}
          ongoing={selOngoingCost}
          unit="crores"
        />
      </div>
    </section>
  )
}
