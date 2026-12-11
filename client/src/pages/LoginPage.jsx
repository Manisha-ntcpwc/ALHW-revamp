import { useState } from 'react'
import { Eye, EyeOff, LogIn, User, Lock, AlertCircle } from 'lucide-react'
import { login as loginRequest } from '../api/auth'

export default function LoginPage({ onLogin }) {
  const [loginId,   setLoginId]   = useState('')
  const [password,  setPassword]  = useState('')
  const [showPass,  setShowPass]  = useState(false)
  const [error,     setError]     = useState('')
  const [loading,   setLoading]   = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!loginId.trim() || !password.trim()) {
      setError('Please enter both Login ID and Password.')
      return
    }

    setLoading(true)
    try {
      const user = await loginRequest(loginId.trim(), password)
      onLogin(user)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen w-full">

      {/* ── Left panel: branding ── */}
      <div
        className="hidden w-[45%] flex-col items-center justify-between px-12 py-10 lg:flex"
        style={{
          background: 'linear-gradient(160deg, var(--color-brown) 0%, var(--color-brown-deep) 60%, #071824 100%)',
        }}
      >
        {/* Top: Govt label */}
        <div className="flex w-full items-center gap-3">
          <img
            src="/ALHW-seal.png"
            alt="India Seal"
            className="h-10 w-10 rounded-full bg-cream/10 p-0.5 ring-1 ring-cream/20"
          />
          <div className="leading-tight">
            <div className="text-[11px] font-medium text-cream/60">भारत सरकार</div>
            <div className="text-[11px] font-semibold text-cream">Government of India</div>
          </div>
        </div>

        {/* Center: main branding */}
        <div className="flex flex-col items-center gap-8 text-center">
          <div className="relative">
            <div
              className="absolute inset-0 rounded-full blur-2xl opacity-30"
              style={{ background: 'var(--color-brass-light)' }}
            />
            <img
              src="/ALHW-seal.png"
              alt="ALHW Seal"
              className="relative h-32 w-32 rounded-full bg-cream/10 p-2 ring-2 ring-brass-light/40 shadow-2xl"
            />
          </div>

          <div className="space-y-3">
            <h1 className="text-3xl font-bold leading-tight tracking-tight text-cream">
              Andaman Lakshadweep<br />Harbour Works
            </h1>
            <p className="text-sm text-cream/60 leading-relaxed">
              Ministry of Ports, Shipping &amp; Waterways
            </p>
            <div
              className="mx-auto h-px w-24 opacity-30"
              style={{ background: 'var(--color-brass-light)' }}
            />
            <p className="text-xs text-cream/40 leading-relaxed max-w-xs">
              Integrated Project Management &amp; Monitoring Dashboard for
              Harbour Infrastructure across Island Territories of India
            </p>
          </div>
        </div>

        {/* Bottom: footer note */}
        <p className="text-center text-[10px] text-cream/30 leading-relaxed">
          This system is intended for authorised ALHW personnel only.<br />
          Unauthorised access is strictly prohibited.
        </p>
      </div>

      {/* ── Right panel: form ── */}
      <div
        className="relative flex flex-1 flex-col items-center justify-center px-5 py-12 sm:px-10"
        style={{
          backgroundImage: "url('/Tranquil Coastal Harbour with Lighthouse.png')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        {/* Overlay so form is readable */}
        <div className="absolute inset-0 bg-white/20" />

        {/* Mobile logo */}
        <div className="relative z-10 mb-8 flex flex-col items-center gap-3 lg:hidden">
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

        {/* Card */}
        <div className="relative z-10 w-full max-w-sm rounded-2xl shadow-2xl backdrop-blur-md" style={{ background: 'rgba(255,255,255,0.18)', border: '1px solid rgba(255,255,255,0.35)' }}>

          {/* Card header */}
          <div
            className="rounded-t-2xl px-8 py-6 text-white"
            style={{ background: 'rgba(255,255,255,0.15)', borderBottom: '1px solid rgba(255,255,255,0.2)' }}
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full" style={{ background: 'rgba(255,255,255,0.2)' }}>
                <LogIn size={18} strokeWidth={1.8} className="text-black" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-black">Sign In</h2>
                <p className="text-[11px] text-black/60">ALHW Project Dashboard</p>
              </div>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-5 px-8 py-7">

            {/* Error banner */}
            {error && (
              <div className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-xs text-red-600">
                <AlertCircle size={14} strokeWidth={1.8} className="mt-0.5 shrink-0" />
                {error}
              </div>
            )}

            {/* Login ID */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold uppercase tracking-wide text-black">
                Login ID
              </label>
              <div className="relative">
                <User
                  size={15}
                  strokeWidth={1.8}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-black/50"
                />
                <input
                  type="text"
                  value={loginId}
                  onChange={(e) => setLoginId(e.target.value)}
                  placeholder="e.g. ALHW_20"
                  autoComplete="username"
                  className="h-11 w-full rounded-lg pl-9 pr-4 text-sm text-black placeholder-black/40 transition-colors focus:outline-none focus:ring-2 focus:ring-white/40"
                  style={{ background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.3)' }}
                />
              </div>
            </div>

            {/* Password */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold uppercase tracking-wide text-black">
                Password
              </label>
              <div className="relative">
                <Lock
                  size={15}
                  strokeWidth={1.8}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-black/50"
                />
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  className="h-11 w-full rounded-lg pl-9 pr-10 text-sm text-black placeholder-black/40 transition-colors focus:outline-none focus:ring-2 focus:ring-white/40"
                  style={{ background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.3)' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-black/50 transition-colors hover:text-black"
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                >
                  {showPass ? <EyeOff size={15} strokeWidth={1.8} /> : <Eye size={15} strokeWidth={1.8} />}
                </button>
              </div>
              <div className="text-right">
                <button
                  type="button"
                  className="text-[11px] text-white/70 transition-colors hover:text-white"
                >
                  Forgot Password?
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-lg text-sm font-semibold text-cream shadow-sm transition-opacity hover:opacity-90 disabled:opacity-60"
              style={{ background: 'linear-gradient(90deg, var(--color-brown) 0%, var(--color-brown-deep) 100%)' }}
            >
              {loading ? (
                <>
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                  </svg>
                  Signing in…
                </>
              ) : (
                <>
                  <LogIn size={16} strokeWidth={1.8} />
                  Sign In
                </>
              )}
            </button>
          </form>

          {/* Card footer */}
          <div className="rounded-b-2xl px-8 py-4" style={{ borderTop: '1px solid rgba(255,255,255,0.2)' }}>
            <p className="text-center text-[11px] text-white/60">
              For access issues contact{' '}
              <a href="mailto:ce-alhw@nic.in" className="text-white/90 hover:underline">
                ce-alhw@nic.in
              </a>
            </p>
          </div>
        </div>

        {/* Bottom govt note */}
        <p className="relative z-10 mt-8 text-center text-[11px] text-white/70 drop-shadow">
          © {new Date().getFullYear()} Government of India · Ministry of Ports, Shipping &amp; Waterways
        </p>
      </div>
    </div>
  )
}
