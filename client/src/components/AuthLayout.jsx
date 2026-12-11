const glassCard = { background: 'rgba(255,255,255,0.18)', border: '1px solid rgba(255,255,255,0.35)' }

function BrandPanel() {
  return (
    <div
      className="hidden w-[45%] flex-col items-center justify-between px-12 py-10 lg:flex"
      style={{ background: 'linear-gradient(160deg, var(--color-brown) 0%, var(--color-brown-deep) 60%, #071824 100%)' }}
    >
      <div className="flex w-full items-center gap-3">
        <img src="/ALHW-seal.png" alt="" className="h-10 w-10 rounded-full bg-cream/10 p-0.5 ring-1 ring-cream/20" />
        <div className="leading-tight">
          <div className="text-[11px] font-medium text-cream/60">भारत सरकार · Government of India</div>
          <div className="text-[13px] font-semibold text-cream">Andaman Lakshadweep Harbour Works (ALHW)</div>
          <div className="text-[11px] text-cream/60">Ministry of Ports, Shipping &amp; Waterways</div>
        </div>
      </div>

      <div className="flex flex-col items-center gap-8 text-center">
        <div className="relative">
          <div className="absolute inset-0 rounded-full opacity-30 blur-2xl" style={{ background: 'var(--color-brass-light)' }} />
          <img
            src="/ALHW-seal.png"
            alt="ALHW Seal"
            className="relative h-32 w-32 rounded-full bg-cream/10 p-2 shadow-2xl ring-2 ring-brass-light/40"
          />
        </div>
        <div className="space-y-3">
          <h1 className="text-3xl font-bold leading-tight tracking-tight text-cream">
            Andaman Lakshadweep
            <br />
            Harbour Works
          </h1>
          <p className="text-sm leading-relaxed text-cream/60">Ministry of Ports, Shipping &amp; Waterways</p>
          <div className="mx-auto h-px w-24 opacity-30" style={{ background: 'var(--color-brass-light)' }} />
          <p className="max-w-xs text-xs leading-relaxed text-cream/40">
            Integrated Project Management &amp; Monitoring Dashboard for Harbour Infrastructure across Island
            Territories of India
          </p>
        </div>
      </div>

      <p className="text-center text-[10px] leading-relaxed text-cream/30">
        This system is intended for authorised ALHW personnel only.
        <br />
        Unauthorised access is strictly prohibited.
      </p>
    </div>
  )
}

// Google's terms require this notice wherever the reCAPTCHA badge is hidden
function RecaptchaNotice() {
  return (
    <p className="text-center text-[10px] leading-relaxed text-black/60">
      This site is protected by reCAPTCHA and the Google{' '}
      <a href="https://policies.google.com/privacy" target="_blank" rel="noreferrer" className="underline">
        Privacy Policy
      </a>{' '}
      and{' '}
      <a href="https://policies.google.com/terms" target="_blank" rel="noreferrer" className="underline">
        Terms of Service
      </a>{' '}
      apply.
    </p>
  )
}

function DevelopedBy() {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <span className="text-[10px] font-medium uppercase tracking-wider text-black/60">Developed and hosted by</span>
      <div className="flex items-center gap-3 rounded-lg bg-white/85 px-3 py-1.5 shadow-sm">
        <img src="/iitm-logo.png" alt="IIT Madras" className="h-11 w-auto object-contain" />
        <span className="h-8 w-px bg-black/15" aria-hidden="true" />
        <img
          src="/ntcpwc-logo.png"
          alt="National Technology Centre for Ports, Waterways and Coasts (NTCPWC)"
          className="h-11 w-auto object-contain"
        />
      </div>
    </div>
  )
}

/**
 * Frame of the public pages (sign in, forgot / reset password): branding on
 * the left, a glass card on the right, and under the card the reCAPTCHA
 * notice and the IIT Madras / NTCPWC credit.
 */
export default function AuthLayout({ icon: Icon, title, subtitle, children, footer }) {
  return (
    <div className="flex min-h-screen w-full">
      <BrandPanel />

      <main
        id="main-content"
        className="relative flex flex-1 flex-col items-center justify-center px-5 py-10 sm:px-10"
        style={{
          backgroundImage: "url('/Tranquil Coastal Harbour with Lighthouse.png')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="absolute inset-0 bg-white/20" />

        <div className="relative z-10 mb-6 flex flex-col items-center gap-3 lg:hidden">
          <img
            src="/ALHW-seal.png"
            alt="ALHW"
            className="h-16 w-16 rounded-full p-1 ring-2 ring-seal/30"
            style={{ background: 'linear-gradient(135deg, var(--color-brown), var(--color-brown-deep))' }}
          />
          <div className="text-center">
            <div className="text-base font-bold text-ink">Andaman Lakshadweep Harbour Works</div>
            <div className="text-xs text-ink-dim">Ministry of Ports, Shipping &amp; Waterways</div>
          </div>
        </div>

        <div className="relative z-10 w-full max-w-sm rounded-2xl shadow-2xl backdrop-blur-md" style={glassCard}>
          <div
            className="rounded-t-2xl px-8 py-6"
            style={{ background: 'rgba(255,255,255,0.15)', borderBottom: '1px solid rgba(255,255,255,0.2)' }}
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full" style={{ background: 'rgba(255,255,255,0.2)' }}>
                <Icon size={18} strokeWidth={1.8} className="text-black" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-black">{title}</h2>
                <p className="text-[11px] text-black/60">{subtitle}</p>
              </div>
            </div>
          </div>

          <div className="px-8 py-7">{children}</div>

          <div className="flex flex-col gap-4 rounded-b-2xl px-8 py-4" style={{ borderTop: '1px solid rgba(255,255,255,0.2)' }}>
            {footer}
            <RecaptchaNotice />
            <DevelopedBy />
          </div>
        </div>

        <p className="relative z-10 mt-6 text-center text-[11px] text-white/80 drop-shadow">
          © {new Date().getFullYear()} Government of India · Ministry of Ports, Shipping &amp; Waterways
        </p>
      </main>
    </div>
  )
}

