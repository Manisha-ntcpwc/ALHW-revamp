import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ShieldCheck, Lock, Loader2, ArrowLeft } from 'lucide-react'
import { checkResetToken, resetPassword } from '../api/auth'
import AuthLayout from '../components/AuthLayout'
import { PORTAL_NAME } from '../config/portal'
import PasswordRules from '../components/PasswordRules'
import { Alert } from '../components/ui'
import { authInputCls, primaryBg } from '../components/styles'
import { meetsPasswordPolicy } from '../lib/passwordPolicy'

const backToSignIn = (
  <Link to="/login" className="flex items-center justify-center gap-1.5 text-[11px] font-medium text-black/70 hover:text-black hover:underline">
    <ArrowLeft size={12} aria-hidden="true" />
    Back to Sign In
  </Link>
)

function PasswordField({ id, label, value, onChange, autoFocus }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-xs font-semibold uppercase tracking-wide text-black">
        {label}
      </label>
      <div className="relative">
        <Lock size={15} strokeWidth={1.8} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-black/50" />
        <input
          id={id}
          type="password"
          value={value}
          onChange={onChange}
          autoComplete="new-password"
          autoFocus={autoFocus}
          className={authInputCls}
        />
      </div>
    </div>
  )
}

export default function ResetPasswordPage() {
  const [params] = useSearchParams()
  const token = params.get('token') || ''

  // checking | valid | invalid | done
  const [state, setState] = useState(token ? 'checking' : 'invalid')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!token) return undefined
    let cancelled = false
    checkResetToken(token)
      .then(({ valid }) => !cancelled && setState(valid ? 'valid' : 'invalid'))
      .catch(() => !cancelled && setState('invalid'))
    return () => {
      cancelled = true
    }
  }, [token])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!meetsPasswordPolicy(password)) {
      setError('The new password does not meet all the requirements.')
      return
    }
    if (password !== confirm) {
      setError('The passwords do not match.')
      return
    }
    setSubmitting(true)
    try {
      const res = await resetPassword({ token, password })
      setMessage(res.message)
      setState('done')
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout icon={ShieldCheck} title="Set a New Password" subtitle={PORTAL_NAME} footer={backToSignIn}>
      {state === 'checking' && (
        <p className="flex items-center justify-center gap-2 text-sm text-black/70">
          <Loader2 size={16} className="animate-spin" aria-hidden="true" /> Checking the link…
        </p>
      )}

      {state === 'invalid' && (
        <div className="flex flex-col gap-4">
          <Alert type="error">This reset link is invalid, already used or expired.</Alert>
          <Link to="/forgot-password" className="text-center text-sm font-semibold text-black hover:underline">
            Request a new link
          </Link>
        </div>
      )}

      {state === 'done' && (
        <div className="flex flex-col gap-4">
          <Alert type="success">{message}</Alert>
          <Link
            to="/login"
            className="flex h-11 items-center justify-center rounded-lg text-sm font-semibold text-cream"
            style={primaryBg}
          >
            Go to Sign In
          </Link>
        </div>
      )}

      {state === 'valid' && (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <Alert type="error">{error}</Alert>
          <PasswordField id="new-password" label="New Password" value={password} onChange={(e) => setPassword(e.target.value)} autoFocus />
          <PasswordRules password={password} tone="glass" />
          <PasswordField id="confirm-password" label="Confirm Password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
          <button
            type="submit"
            disabled={submitting}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-lg text-sm font-semibold text-cream shadow-sm transition-opacity hover:opacity-90 disabled:opacity-60"
            style={primaryBg}
          >
            {submitting && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
            Save Password
          </button>
        </form>
      )}
    </AuthLayout>
  )
}
