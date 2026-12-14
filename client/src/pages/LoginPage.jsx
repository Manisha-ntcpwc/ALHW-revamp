import { useState } from 'react'
import { Link } from 'react-router-dom'
import { LogIn, User, Lock, Eye, EyeOff, Loader2, History } from 'lucide-react'
import { login } from '../api/auth'
import useRecaptcha from '../hooks/useRecaptcha'
import { useAuthStore } from '../stores/useAuthStore'
import AuthLayout from '../components/AuthLayout'
import { Alert } from '../components/ui'
import { authInputCls, primaryBg } from '../components/styles'
import { PORTAL_NAME } from '../config/portal'
import { formatDateTime } from '../lib/format'

export default function LoginPage() {
  const notice = useAuthStore((s) => s.notice)
  const clearNotice = useAuthStore((s) => s.clearNotice)
  const executeRecaptcha = useRecaptcha()

  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')
  // undefined: nothing to show; null: never reset; string: ISO time of the last reset
  const [lastReset, setLastReset] = useState(undefined)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    clearNotice()
    setError('')
    setLastReset(undefined)
    if (!identifier.trim() || !password) {
      setError('Please enter both Login ID and Password.')
      return
    }

    setSubmitting(true)
    try {
      const captchaToken = await executeRecaptcha('login')
      // On success the auth store changes and the router leaves this page
      await login({ identifier: identifier.trim(), password, captchaToken })
    } catch (err) {
      setError(err?.message || 'Something went wrong. Please try again.')
      if (err?.details && 'lastPasswordResetAt' in err.details) setLastReset(err.details.lastPasswordResetAt)
      setPassword('')
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      icon={LogIn}
      title="Sign In"
      subtitle={PORTAL_NAME}
      footer={
        <p className="text-center text-[11px] text-black/70">
          For access issues contact{' '}
          <a href="mailto:ce-alhw@nic.in" className="font-medium text-black hover:underline">
            ce-alhw@nic.in
          </a>
        </p>
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
        <Alert type="warning">{notice}</Alert>
        <Alert type="error">
          {error && (
            <>
              {error}
              {lastReset !== undefined && (
                <span className="mt-1 block text-xs font-normal">
                  <History size={12} strokeWidth={1.8} className="mr-1 inline-block align-[-2px]" aria-hidden="true" />
                  Password last reset on:{' '}
                  <strong className="font-semibold">{lastReset ? formatDateTime(lastReset) : 'Not reset since account creation'}</strong>
                </span>
              )}
            </>
          )}
        </Alert>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="identifier" className="text-xs font-semibold uppercase tracking-wide text-black">
            Login ID or Email
          </label>
          <div className="relative">
            <User size={15} strokeWidth={1.8} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-black/50" />
            <input
              id="identifier"
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="e.g. ALHW_20"
              autoComplete="username"
              autoFocus
              className={authInputCls}
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="password" className="text-xs font-semibold uppercase tracking-wide text-black">
            Password
          </label>
          <div className="relative">
            <Lock size={15} strokeWidth={1.8} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-black/50" />
            <input
              id="password"
              type={showPass ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
              className={`${authInputCls} pr-10`}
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
            <Link to="/forgot-password" className="rounded px-1 py-0.5 text-xs font-semibold text-[#0b3d91] underline decoration-[#0b3d91]/40 underline-offset-2 transition-colors hover:bg-white/60 hover:text-[#062a66] hover:decoration-[#062a66] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b3d91]">
              Forgot Password?
            </Link>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-lg text-sm font-semibold text-cream shadow-sm transition-opacity hover:opacity-90 disabled:opacity-60"
          style={primaryBg}
        >
          {submitting ? (
            <>
              <Loader2 size={16} className="animate-spin" aria-hidden="true" />
              Signing in…
            </>
          ) : (
            <>
              <LogIn size={16} strokeWidth={1.8} aria-hidden="true" />
              Sign In
            </>
          )}
        </button>
      </form>
    </AuthLayout>
  )
}
