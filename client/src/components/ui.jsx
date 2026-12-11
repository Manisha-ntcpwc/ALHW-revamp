import { useId, useState } from 'react'
import { AlertCircle, CheckCircle2, Eye, EyeOff, Info, Loader2 } from 'lucide-react'
import { inputCls, primaryBg } from './styles'

// A labelled form control; children receives the generated id
export function Field({ label, required, hint, children }) {
  const id = useId()
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label}
        {required && <span className="ml-0.5 text-red-500" aria-hidden="true">*</span>}
      </label>
      {children(id)}
      {hint && <p className="text-xs text-ink-faint">{hint}</p>}
    </div>
  )
}

export function PasswordInput({ id, value, onChange, autoComplete, placeholder, className = inputCls }) {
  const [shown, setShown] = useState(false)
  return (
    <div className="relative">
      <input
        id={id}
        type={shown ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        placeholder={placeholder}
        required
        className={`${className} pr-10`}
      />
      <button
        type="button"
        onClick={() => setShown((v) => !v)}
        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-faint transition-colors hover:text-ink"
        aria-label={shown ? 'Hide password' : 'Show password'}
      >
        {shown ? <EyeOff size={15} strokeWidth={1.8} /> : <Eye size={15} strokeWidth={1.8} />}
      </button>
    </div>
  )
}

const ALERT_STYLES = {
  error: { cls: 'border-red-200 bg-red-50 text-red-700', Icon: AlertCircle },
  success: { cls: 'border-green-200 bg-green-50 text-green-800', Icon: CheckCircle2 },
  info: { cls: 'border-sky-200 bg-sky-50 text-sky-900', Icon: Info },
  warning: { cls: 'border-amber-200 bg-amber-50 text-amber-900', Icon: AlertCircle },
}

export function Alert({ type = 'info', children, className = '' }) {
  if (!children) return null
  const { cls, Icon } = ALERT_STYLES[type]
  return (
    <div
      role={type === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-2.5 rounded-lg border px-3.5 py-3 text-sm ${cls} ${className}`}
    >
      <Icon size={16} strokeWidth={1.8} className="mt-0.5 shrink-0" />
      <div className="min-w-0 whitespace-pre-line">{children}</div>
    </div>
  )
}

export function Button({ variant = 'primary', loading, children, className = '', disabled, ...props }) {
  const base =
    'inline-flex h-9 items-center justify-center gap-2 rounded px-4 text-sm font-semibold transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60'
  const variants = {
    primary: 'text-cream',
    secondary: 'border border-ink/15 bg-ivory text-ink hover:bg-slate',
    danger: 'bg-red-600 text-white',
    success: 'bg-green-700 text-white',
  }
  return (
    <button
      {...props}
      disabled={disabled || loading}
      className={`${base} ${variants[variant]} ${className}`}
      style={variant === 'primary' ? primaryBg : undefined}
    >
      {loading && <Loader2 size={15} className="animate-spin" aria-hidden="true" />}
      {children}
    </button>
  )
}

// Page title block used by every signed-in page
export function PageTitle({ title, subtitle, actions }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="text-xl font-semibold text-ink">{title}</h2>
        {subtitle && <p className="text-sm text-ink-dim">{subtitle}</p>}
      </div>
      {actions}
    </div>
  )
}

export function Card({ title, children, className = '' }) {
  return (
    <div className={`rounded-xl border border-ink/10 bg-ivory p-4 shadow-sm sm:p-5 ${className}`}>
      {title && <h3 className="mb-4 text-base font-semibold text-ink">{title}</h3>}
      {children}
    </div>
  )
}

export function StatusBadge({ children, tone = 'neutral' }) {
  const tones = {
    neutral: 'bg-ink/10 text-ink-dim',
    info: 'bg-seal/15 text-seal',
    success: 'bg-sea/15 text-sea',
    warning: 'bg-amber-500/15 text-amber-700',
    danger: 'bg-red-500/15 text-red-600',
  }
  return (
    <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${tones[tone]}`}>
      {children}
    </span>
  )
}
