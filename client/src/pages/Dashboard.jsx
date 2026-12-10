import SummaryCards from '../components/SummaryCards'
import RegionDetail from '../components/RegionDetail'
import DivisionAnalysis from '../components/DivisionAnalysis'
import { regions } from '../data/dashboardData'

export default function Dashboard() {
  return (
    <>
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
