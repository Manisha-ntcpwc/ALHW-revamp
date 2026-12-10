import Hero from '../components/Hero'
import RegionColumn from '../components/RegionColumn'
import RankingStrip from '../components/RankingStrip'
import { regions } from '../data/dashboardData'

export default function Dashboard() {
  return (
    <>
      <Hero />

      <section className="w-full bg-ivory">
        <div className="w-full px-6 py-12 md:px-10 md:py-16 lg:px-20 xl:px-32">
          <div className="mb-10 flex items-start gap-4">
            <div className="mt-1.5 h-10 w-[3px] shrink-0 bg-brass" aria-hidden="true" />
            <div>
              <h2 className="text-2xl font-medium leading-tight text-ink">
                Division overview
              </h2>
              <p className="mt-1 text-sm text-ink-dim">
                Active status across Andaman &amp; Nicobar, Lakshadweep, and Sagarmala.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-x-14 gap-y-12 md:grid-cols-3 lg:gap-x-20">
            {regions.map((r, i) => (
              <RegionColumn key={r.key} region={r} index={i} />
            ))}
          </div>
        </div>
      </section>

      <RankingStrip />
    </>
  )
}
