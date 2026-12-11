import { Construction } from 'lucide-react'
import SummaryCards from '../components/SummaryCards'
import RegionDetail from '../components/RegionDetail'
import DivisionAnalysis from '../components/DivisionAnalysis'
import { regions } from '../data/dashboardData'

function UnderDevelopmentNotice() {
  return (
    <div className="px-3 pt-4 sm:px-4 md:px-6 lg:px-8">
      <div
        role="status"
        className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-amber-900 shadow-sm"
      >
        <Construction size={20} className="mt-0.5 shrink-0" aria-hidden="true" />
        <div>
          <p className="text-sm font-semibold">Dashboard under development</p>
          <p className="text-sm">
            The figures below are sample data for layout review only and do not reflect live project information.
          </p>
        </div>
      </div>
    </div>
  )
}

export default function Dashboard() {
  return (
    <>
      <UnderDevelopmentNotice />
      <SummaryCards />

      <section className="w-full bg-ivory">
        <div className="w-full space-y-6 px-3 py-6 sm:space-y-10 sm:px-4 sm:py-10 md:px-6 lg:px-8">
          {regions.map((region, i) => (
            <RegionDetail key={region.key} region={region} index={i} />
          ))}
        </div>
      </section>

      <DivisionAnalysis />
    </>
  )
}
