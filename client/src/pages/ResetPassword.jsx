import { useEffect, useState } from 'react'
import { KeyRound, Eye, EyeOff, Check, X, Loader2, AlertTriangle, CheckCircle2 } from 'lucide-react'
import { checkResetToken, submitNewPassword } from '../api/auth'

// Route: <Route path="/reset-password" element={<ResetPassword />} />  (public, no login needed)

const headerBg = { background: 'linear-gradient(120deg, var(--color-brown) 0%, var(--color-brown-deep) 100%)' }
const inputCls =
  'h-10 w-full rounded-lg border border-ink/12 bg-ink/[0.02] pl-3 pr-10 text-sm text-ink transition-colors focus:border-seal focus:bg-white focus:outline-none focus:ring-2 focus:ring-seal/15'

const RULES = [
  { label: 'At least 8 characters', test: (p) => p.length >= 8 },
  { label: 'Contains a letter', test: (p) => /[A-Za-z]/.test(p) },
  { label: 'Contains a number', test: (p) => /\d/.test(p) },
]

// Read the token once, then remove it from the address bar so it isn't
// left in browser history or sent in Referer headers.
function takeTokenFromUrl() {
  const params = new URLSearchParams(window.location.search)
  const token = params.get('token') || ''
  if (token) window.history.replaceState(null, '', window.location.pathname)
  return token
}

export default function ResetPassword() {
  const [token] = useState(takeTokenFromUrl)
  const [status, setStatus] = useState('checking') // checking | ready | invalid | done
  const [info, setInfo] = useState(null)
  const [error, setError] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [show, setShow] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!token) {
      setError('This page needs the link from your email.')
      setStatus('invalid')
      return
    }
    checkResetToken(token)
      .then((data) => {
        setInfo(data)
        setStatus('ready')
      })
      .catch((err) => {
        setError(err.message)
        setStatus('invalid')
      })
  }, [token])

  const rulesOk = RULES.every((r) => r.test(password))
  const matches = password.length > 0 && password === confirm
  const isInvite = info?.purpose === 'invite'

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!rulesOk || !matches) return
    setSaving(true)
    setError('')
    try {
      await submitNewPassword(token, password)
      setStatus('done')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-ink/[0.03] p-4">
      <div className="w-full max-w-md overflow-hidden rounded-2xl bg-ivory shadow-xl">
        <div className="flex items-center gap-3 px-6 py-5" style={headerBg}>
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-cream/15 text-cream ring-2 ring-cream/25">
            <KeyRound size={20} strokeWidth={1.8} aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-lg font-semibold text-cream">{isInvite ? 'Set your password' : 'Reset your password'}</h1>
            {info && (
              <p className="text-xs text-cream/75">
                {info.userName} · <span className="font-mono">{info.loginId}</span>
              </p>
            )}
          </div>
        </div>

        <div className="px-6 py-6">
          {status === 'checking' && (
            <p className="flex items-center justify-center gap-2 py-6 text-sm text-ink-dim">
              <Loader2 size={16} className="animate-spin" /> Checking your link…
            </p>
          )}

          {status === 'invalid' && (
            <div className="flex flex-col items-center gap-3 py-4 text-center">
              <AlertTriangle size={32} className="text-amber-500" />
              <p className="text-sm text-ink">{error}</p>
              <a href="/login" className="text-sm font-medium text-seal hover:underline">Back to login</a>
            </div>
          )}

          {status === 'done' && (
            <div className="flex flex-col items-center gap-3 py-4 text-center">
              <CheckCircle2 size={36} className="text-sea" />
              <p className="text-sm text-ink">Your password has been set. Use it to log in now.</p>
              <a href="/login" className="rounded-lg px-5 py-2 text-sm font-semibold text-cream" style={headerBg}>Go to login</a>
            </div>
          )}

          {status === 'ready' && (
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="new-password" className="text-[13px] font-medium text-ink">New password</label>
                <div className="relative">
                  <input id="new-password" type={show ? 'text' : 'password'} autoComplete="new-password" autoFocus
                    value={password} onChange={(e) => setPassword(e.target.value)} className={inputCls} />
                  <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-ink-faint hover:text-ink">
                    {show ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                <ul className="mt-1 space-y-0.5">
                  {RULES.map((r) => {
                    const ok = r.test(password)
                    return (
                      <li key={r.label} className={`flex items-center gap-1.5 text-xs ${ok ? 'text-sea' : 'text-ink-faint'}`}>
                        {ok ? <Check size={12} strokeWidth={2.5} /> : <X size={12} strokeWidth={2.5} />}
                        {r.label}
                      </li>
                    )
                  })}
                </ul>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="confirm-password" className="text-[13px] font-medium text-ink">Confirm password</label>
                <input id="confirm-password" type={show ? 'text' : 'password'} autoComplete="new-password"
                  value={confirm} onChange={(e) => setConfirm(e.target.value)} className={inputCls} />
                {confirm && !matches && <p className="text-xs text-red-500">Passwords do not match</p>}
              </div>

              {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">{error}</p>}

              <button type="submit" disabled={!rulesOk || !matches || saving}
                className="flex h-10 items-center justify-center gap-1.5 rounded-lg text-sm font-semibold text-cream shadow-sm transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
                style={headerBg}>
                {saving && <Loader2 size={14} className="animate-spin" />}
                {saving ? 'Saving…' : isInvite ? 'Set password' : 'Reset password'}
              </button>
            </form>
          )}
        </div>
      </div>
    </main>
  )
}