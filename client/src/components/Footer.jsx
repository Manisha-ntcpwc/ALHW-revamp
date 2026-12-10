import { Mail, Phone, MapPin, ExternalLink, Shield, FileText, HelpCircle } from 'lucide-react'

const QUICK_LINKS = [
  'Dashboard',
  'User Management',
  'Module Management',
  'Project Management',
]

const BOTTOM_LINKS = [
  { label: 'Privacy Policy',    icon: Shield   },
  { label: 'Disclaimer',        icon: FileText },
  { label: 'Help & Support',    icon: HelpCircle },
]

export default function Footer() {
  return (
    <footer
      className="w-full"
      style={{ background: 'linear-gradient(180deg, var(--color-brown) 0%, var(--color-brown-deep) 100%)' }}
    >
      {/* ── Main footer body ───────────────────────────────────── */}
      <div className="w-full px-4 py-10 md:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-[2fr_1fr_1fr] lg:gap-16">

          {/* Brand */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-4">
              <img
                src="/ALHW-seal.png"
                alt="ALHW Seal"
                className="h-14 w-14 shrink-0 rounded-full bg-cream/10 p-1 ring-1 ring-cream/20"
              />
              <div className="leading-snug">
                <div className="text-[11px] font-medium text-cream-dim">
                  भारत सरकार / Government of India
                </div>
                <div className="text-base font-semibold text-cream">
                  Andaman Lakshadweep Harbour Works
                </div>
                <div className="text-[11px] text-cream-faint">
                  Ministry of Ports, Shipping &amp; Waterways
                </div>
              </div>
            </div>

            <p className="max-w-xs text-xs leading-relaxed text-cream-dim/70">
              ALHW oversees harbour infrastructure and maritime connectivity across the
              Andaman &amp; Nicobar Islands and Lakshadweep Group of Islands under the
              Ministry of Ports, Shipping &amp; Waterways.
            </p>

            <a
              href="https://ports.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-fit items-center gap-1.5 rounded-sm border border-cream/20 px-3 py-1.5 text-xs text-cream-dim transition-colors hover:border-cream/40 hover:text-cream"
            >
              <ExternalLink size={11} strokeWidth={1.8} />
              ports.gov.in
            </a>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="mb-4 text-[11px] font-semibold uppercase tracking-widest text-brass-light">
              Quick Links
            </h3>
            <ul className="space-y-2.5">
              {QUICK_LINKS.map((link) => (
                <li key={link}>
                  <a
                    href="#"
                    className="flex items-center gap-2 text-sm text-cream-dim transition-colors hover:text-cream"
                  >
                    <span className="h-px w-3 bg-brass-light/50" />
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-4 text-[11px] font-semibold uppercase tracking-widest text-brass-light">
              Contact
            </h3>
            <ul className="space-y-3 text-sm text-cream-dim">
              <li className="flex items-start gap-2.5">
                <MapPin size={14} strokeWidth={1.6} className="mt-0.5 shrink-0 text-brass-light" />
                <span className="leading-snug">
                  Chief Engineer, ALHW<br />
                  Andaman &amp; Nicobar Administration<br />
                  Port Blair – 744 101
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone size={14} strokeWidth={1.6} className="shrink-0 text-brass-light" />
                <span>+91 3192 – 230 XXX</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail size={14} strokeWidth={1.6} className="shrink-0 text-brass-light" />
                <span>ce-alhw@nic.in</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* ── Divider ────────────────────────────────────────────── */}
      <div
        className="mx-4 h-px md:mx-6 lg:mx-8"
        style={{ background: 'linear-gradient(90deg, transparent 0%, rgba(223,240,247,0.15) 50%, transparent 100%)' }}
      />

      {/* ── Bottom strip ───────────────────────────────────────── */}
      <div className="w-full px-4 py-4 md:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-y-3 gap-x-6 text-[11px] text-cream-dim/60">

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="font-medium text-cream-dim">
              &copy; {new Date().getFullYear()} ALHW · Government of India
            </span>
            <span className="hidden h-3 w-px bg-cream/20 sm:block" />
            <span>Last updated: December 2026</span>
            <span className="hidden h-3 w-px bg-cream/20 sm:block" />
            <span>Content owned by Ministry of Ports, Shipping &amp; Waterways</span>
          </div>

          <div className="flex items-center gap-4">
            {BOTTOM_LINKS.map(({ label, icon: Icon }) => (
              <a
                key={label}
                href="#"
                className="flex items-center gap-1 transition-colors hover:text-cream-dim"
              >
                <Icon size={11} strokeWidth={1.8} />
                {label}
              </a>
            ))}
          </div>

        </div>
      </div>
    </footer>
  )
}
