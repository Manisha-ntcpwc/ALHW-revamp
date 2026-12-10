export default function PageHeader() {
  return (
    <section className="w-full bg-ivory">
      <div className="flex w-full flex-wrap items-start justify-between gap-y-6 gap-x-12 px-6 py-10 md:px-10 md:py-14 lg:px-20 xl:px-32">
        <div className="flex items-start gap-5">
          <div className="mt-1.5 h-20 w-[3px] shrink-0 bg-brass" aria-hidden="true" />
          <div>
            <h1 className="text-3xl font-light leading-[1.1] text-ink md:text-[2.5rem]">
              Andaman Lakshadweep Harbour Works
            </h1>
            <p className="mt-4 max-w-2xl text-sm text-ink-dim">
              Ministry of Ports, Shipping &amp; Waterways, Government of India
            </p>
          </div>
        </div>

        <div className="text-right text-xs">
          <div className="text-ink-dim">Last updated</div>
          <div className="mt-1 text-sm font-medium tnum text-ink">
            10 December 2026, 09:42 IST
          </div>
        </div>
      </div>
    </section>
  )
}
