import { useState } from 'react'
import { Search, Bell } from 'lucide-react'

const SECTIONS = ['Overview', 'Projects', 'People', 'Reports']

export default function TopNav() {
  const [active, setActive] = useState('Overview')

  return (
    <header
      className="relative w-full"
      style={{
        background:
          'linear-gradient(180deg, var(--color-brown) 0%, var(--color-brown-deep) 100%)',
      }}
    >
      <div className="flex w-full flex-wrap items-center gap-x-10 gap-y-3 px-6 py-3 md:px-10 lg:px-20 xl:px-32">
        <a
          href="/"
          className="flex items-center gap-3"
          aria-label="Andaman Lakshadweep Harbour Works"
        >
          <img
            src="/ALHW-seal.png"
            alt=""
            aria-hidden="true"
            className="h-12 w-12 shrink-0 rounded-full bg-cream p-0.5 ring-1 ring-brass-light/30"
          />
          <div className="leading-[1.2] text-cream">
            <div className="text-[10px] font-medium text-cream-dim">
              भारत सरकार / Government of India
            </div>
            <div className="text-[13px] font-semibold tracking-tight">
              Ministry of Ports, Shipping &amp; Waterways
            </div>
            <div className="text-[11px] text-cream-dim">
              Andaman Lakshadweep Harbour Works
            </div>
          </div>
        </a>

        <nav className="flex items-center gap-7">
          {SECTIONS.map((section) => {
            const isActive = active === section
            return (
              <button
                key={section}
                onClick={() => setActive(section)}
                className={`text-sm font-medium transition-colors ${
                  isActive
                    ? 'text-brass-light'
                    : 'text-cream-dim hover:text-cream'
                }`}
              >
                {section}
              </button>
            )
          })}
        </nav>

        <div className="ml-auto flex items-center gap-5 text-sm text-cream-dim">
          <button
            className="transition-colors hover:text-cream"
            aria-label="Search"
          >
            <Search size={16} strokeWidth={1.8} />
          </button>
          <button
            className="relative transition-colors hover:text-cream"
            aria-label="Notifications"
          >
            <Bell size={16} strokeWidth={1.8} />
            <span className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-brass-light" />
          </button>
          <span className="hidden h-4 w-px bg-brown-soft sm:block" />
          <span className="hidden font-medium text-cream sm:inline">
            Senior Officer
          </span>
        </div>
      </div>

      <div
        className="absolute inset-x-0 bottom-0 h-[2px]"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, var(--color-brass-light) 50%, transparent 100%)',
        }}
      />
    </header>
  )
}
