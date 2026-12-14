import { Construction } from 'lucide-react'
import SummaryCards from '../components/SummaryCards'
import RegionDetail from '../components/RegionDetail'
import DivisionAnalysis from '../components/DivisionAnalysis'
import { regions } from '../data/dashboardData'

// The whole dashboard is still being built: every section below shows sample
// data. The notice stays on screen while scrolling, and the sections sit in
// one marked frame, so no figure can be taken for live project information.
function UnderDevelopmentNotice() {
  return (
    <div
      role="status"
      className="sticky top-0 z-10 flex items-start gap-3 border-b border-amber-300 bg-amber-50/95 px-4 py-3 text-amber-900 shadow-sm backdrop-blur sm:px-6"
    >
      <Construction size={20} className="mt-0.5 shrink-0" aria-hidden="true" />
      <div>
        <p className="text-sm font-semibold">Dashboard under development</p>
        <p className="text-sm">
          The figures below are sample data for layout review only and do not reflect live project information.
        </p>
      </div>
    </div>
  )
}

export default function Dashboard() {
  return (
    <div className="px-3 py-4 sm:px-4 md:px-6 lg:px-8">
      <section
        aria-label="Dashboard (under development, sample data)"
        className="relative overflow-clip rounded-2xl border-2 border-dashed border-amber-400 bg-ivory"
      >
        <UnderDevelopmentNotice />

        {/* Sample data: shown muted so it reads as a preview, not live figures */}
        <div className="opacity-80 grayscale-[35%]">
          <SummaryCards />

          <div className="w-full space-y-6 px-3 py-6 sm:space-y-10 sm:px-4 sm:py-10 md:px-6">
            {regions.map((region, i) => (
              <RegionDetail key={region.key} region={region} index={i} />
            ))}
          </div>

          <DivisionAnalysis />
        </div>

        <p className="border-t border-dashed border-amber-400 bg-amber-50 px-4 py-2 text-center text-xs font-semibold uppercase tracking-wider text-amber-800">
          Under development · sample data only
        </p>
      </section>
    </div>
  )
}
