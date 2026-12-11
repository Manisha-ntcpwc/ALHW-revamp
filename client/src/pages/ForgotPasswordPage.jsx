import { useState } from 'react'
import { Link } from 'react-router-dom'
import { KeyRound, Mail, Loader2, ArrowLeft } from 'lucide-react'
import { requestPasswordReset } from '../api/auth'
import useRecaptcha from '../hooks/useRecaptcha'
import AuthLayout from '../components/AuthLayout'
import { Alert } from '../components/ui'
import { authInputCls, primaryBg } from '../components/styles'

const backToSignIn = (
  <Link to="/login" className="flex items-center justify-center gap-1.5 text-[11px] font-medium text-black/70 hover:text-black hover:underline">
    <ArrowLeft size={12} aria-hidden="true" />
    Back to Sign In
  </Link>
)

export default function ForgotPasswordPage() {
  const executeRecaptcha = useRecaptcha()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [sentMessage, setSentMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!email.trim()) {
      setError('Please enter your registered email address.')
      return
    }
    setSubmitting(true)
    try {
      const captchaToken = await executeRecaptcha('forgot_password')
      const { message } = await requestPasswordReset({ email: email.trim(), captchaToken })
      setSentMessage(message)
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout icon={KeyRound} title="Forgot Password" subtitle="We will email you a reset link" footer={backToSignIn}>
      {sentMessage ? (
        <Alert type="success">{sentMessage}</Alert>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
          <Alert type="error">{error}</Alert>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="email" className="text-xs font-semibold uppercase tracking-wide text-black">
              Registered Email
            </label>
            <div className="relative">
              <Mail size={15} strokeWidth={1.8} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-black/50" />
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.gov.in"
                autoComplete="email"
                autoFocus
                className={authInputCls}
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-lg text-sm font-semibold text-cream shadow-sm transition-opacity hover:opacity-90 disabled:opacity-60"
            style={primaryBg}
          >
            {submitting && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
            Send Reset Link
          </button>
        </form>
      )}
    </AuthLayout>
  )
}
