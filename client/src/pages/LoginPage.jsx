import { useState } from 'react'
import { Link } from 'react-router-dom'
import { LogIn, User, Lock, Eye, EyeOff, Loader2 } from 'lucide-react'
import { login } from '../api/auth'
import useRecaptcha from '../hooks/useRecaptcha'
import { useAuthStore } from '../stores/useAuthStore'
import AuthLayout from '../components/AuthLayout'
import { Alert } from '../components/ui'
import { authInputCls, primaryBg } from '../components/styles'

export default function LoginPage() {
  const notice = useAuthStore((s) => s.notice)
  const clearNotice = useAuthStore((s) => s.clearNotice)
  const executeRecaptcha = useRecaptcha()

  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    clearNotice()
    setError('')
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
      setPassword('')
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      icon={LogIn}
      title="Sign In"
      subtitle="ALHW Project Dashboard"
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
        <Alert type="error">{error}</Alert>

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
            <Link to="/forgot-password" className="text-[11px] font-medium text-black/70 transition-colors hover:text-black hover:underline">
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
