import { Volume2 } from 'lucide-react'

export default function PageHeader({ title = 'Dashboard', crumbs = ['Home', 'Dashboard Page'] }) {
  return (
    <section className="w-full border-b border-ink/10 bg-slate">
      <div className="flex w-full flex-wrap items-center justify-between gap-y-3 gap-x-6 px-4 py-5 md:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <h1 className="text-xl font-medium text-ink">{title}</h1>
          <button
            aria-label="Read page title aloud"
            className="rounded-sm p-1 text-ink-faint transition-colors hover:text-seal"
          >
            <Volume2 size={16} strokeWidth={1.8} />
          </button>
        </div>

        <nav aria-label="Breadcrumb" className="text-sm text-ink-faint">
          {crumbs.map((crumb, i) => (
            <span key={crumb}>
              {i === crumbs.length - 1 ? (
                <span className="text-ink-dim">{crumb}</span>
              ) : (
                <a href="/" className="text-seal transition-colors hover:text-seal-light">
                  {crumb}
                </a>
              )}
              {i < crumbs.length - 1 && <span className="mx-2 text-ink-faint/60">/</span>}
            </span>
          ))}
        </nav>
      </div>
    </section>
  )
}
