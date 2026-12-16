import { useState, useEffect, useId } from 'react'
import {
  X, UserPlus, Loader2, Lock, User, Briefcase, Mail, Phone, ShieldAlert, ShieldCheck, UserRound, Check, IdCard, Contact, KeyRound,
} from 'lucide-react'
import { ALL_ROLES, ROLES } from '../constants/roles'
import { useMasters, withCurrent } from '../stores/useMasterStore'

const TITLES = ['Mr.', 'Mrs.', 'Ms.', 'Dr.', 'Er.']
// 10 digits, spaces allowed anywhere (e.g. "98400 12345")
const PHONE_PATTERN = '\\s*(?:\\d\\s*){10}'
const ROLE_ICONS = { [ROLES.SUPER_ADMIN]: ShieldAlert, [ROLES.ADMIN]: ShieldCheck, [ROLES.NODAL_OFFICER]: UserRound }
const headerBg = { background: 'linear-gradient(120deg, var(--color-brown) 0%, var(--color-brown-deep) 100%)' }

const inputBase =
  'h-10 w-full rounded-lg border border-ink/12 bg-ink/[0.02] text-sm text-ink placeholder-ink-faint transition-colors hover:border-ink/25 focus:border-seal focus:bg-white focus:outline-none focus:ring-2 focus:ring-seal/15'

const initials = (name = '') =>
  name.trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase() ?? '').join('') || '?'

// ── Building blocks ────────────────────────────────────────────
function Field({ label, required, hint, icon: Icon, prefix, children }) {
  const id = useId()
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[13px] font-medium text-ink">
        {label}
        {required && <span className="ml-0.5 text-red-500">*</span>}
      </label>
      <div className="relative">
        {Icon && <Icon size={15} strokeWidth={1.8} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />}
        {prefix && (
          <span className="pointer-events-none absolute left-9 top-1/2 -translate-y-1/2 border-r border-ink/12 pr-2 text-sm text-ink-dim">
            {prefix}
          </span>
        )}
        {children(id, `${inputBase} ${Icon ? (prefix ? 'pl-[4.75rem]' : 'pl-9') : 'pl-3'} pr-3`)}
      </div>
      {hint && <p className="text-[11px] text-ink-faint">{hint}</p>}
    </div>
  )
}

function Section({ title, icon: Icon, children, cols = 2 }) {
  return (
    <fieldset className="rounded-xl border border-ink/8 bg-white p-4">
      <legend className="flex items-center gap-1.5 px-1.5 text-[11px] font-semibold uppercase tracking-wider text-seal">
        {Icon && <Icon size={13} strokeWidth={2} aria-hidden="true" />}
        {title}
      </legend>
      <div className={`grid grid-cols-1 gap-x-4 gap-y-3.5 ${cols === 2 ? 'sm:grid-cols-2' : ''}`}>{children}</div>
    </fieldset>
  )
}

function RolePicker({ value, onChange, disabled }) {
  return (
    <div role="radiogroup" aria-label="Role" className="grid grid-cols-1 gap-2 sm:grid-cols-3">
      {ALL_ROLES.map((r) => {
        const Icon = ROLE_ICONS[r] ?? UserRound
        const selected = value === r
        return (
          <button
            key={r}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={disabled && !selected}
            onClick={() => !disabled && onChange(r)}
            className={`relative flex items-center gap-2 rounded-lg border px-3 py-2.5 text-left text-sm transition-all ${
              selected
                ? 'border-seal bg-seal/[0.07] font-semibold text-seal ring-1 ring-seal/30'
                : 'border-ink/12 text-ink-dim hover:border-ink/25 hover:bg-ink/[0.03]'
            } ${disabled ? 'cursor-not-allowed' : ''} disabled:opacity-40`}
          >
            <Icon size={16} strokeWidth={1.8} aria-hidden="true" />
            <span className="truncate">{r}</span>
            {selected && (
              <span className="ml-auto flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-seal text-white">
                {disabled ? <Lock size={9} strokeWidth={2.5} /> : <Check size={10} strokeWidth={3} />}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}

const pickForm = (user) => ({
  userName: user?.userName ?? '',
  designation: user?.designation ?? '',
  email: user?.email ?? '',
  phone: user?.phone ?? '',
  role: user?.role ?? ROLES.NODAL_OFFICER,
})

// onSave may return a promise; `false` keeps the modal open (e.g. on API error).
function useSubmit(onSave, onClose) {
  const [saving, setSaving] = useState(false)
  const submit = async (payload) => {
    setSaving(true)
    try {
      const ok = await onSave(payload)
      if (ok !== false) onClose()
    } finally {
      setSaving(false)
    }
  }
  return [saving, submit]
}

// ── Edit User Modal ────────────────────────────────────────────
export function EditUserModal({ user, isSelf = false, onClose, onSave }) {
  const [form, setForm] = useState(() => pickForm(user))
  const [saving, submit] = useSubmit(onSave, onClose)

  useEffect(() => setForm(pickForm(user)), [user])

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))
  const dirty = JSON.stringify(form) !== JSON.stringify(pickForm(user))

  const handleSubmit = (e) => {
    e.preventDefault()
    submit({ ...user, ...form })
  }

  if (!user) return null

  return (
    <ModalShell
      title="Edit User"
      onClose={onClose}
      busy={saving}
      badge={
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-cream/15 text-sm font-semibold text-cream ring-2 ring-cream/25">
          {initials(form.userName || user.userName)}
        </span>
      }
      meta={
        <>
          <span className="truncate">{user.userName}</span>
          {user.loginId && (
            <span className="rounded-md bg-cream/15 px-1.5 py-0.5 font-mono text-[11px] tracking-wide text-cream">{user.loginId}</span>
          )}
          <span className={`inline-flex items-center gap-1 text-[11px] ${user.active ? 'text-emerald-300' : 'text-cream/60'}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${user.active ? 'bg-emerald-300' : 'bg-cream/50'}`} />
            {user.active ? 'Active' : 'Inactive'}
          </span>
        </>
      }
    >
      <form onSubmit={handleSubmit}>
        <div className="flex flex-col gap-4 px-5 py-5 sm:px-6">
          <Section title="Personal details" icon={IdCard}>
            <Field label="Name" required icon={User}>
              {(id, cls) => <input id={id} value={form.userName} onChange={set('userName')} required className={cls} />}
            </Field>
            <Field label="Designation" required icon={Briefcase}>
              {(id, cls) => <input id={id} value={form.designation} onChange={set('designation')} required className={cls} />}
            </Field>
          </Section>

          <Section title="Contact" icon={Contact}>
            <Field label="Email" required icon={Mail}>
              {(id, cls) => <input id={id} type="email" value={form.email} onChange={set('email')} required className={cls} />}
            </Field>
            <Field label="Mobile Number" required icon={Phone} prefix="+91">
              {(id, cls) => (
                <input id={id} type="tel" inputMode="numeric" pattern={PHONE_PATTERN} title="10-digit mobile number"
                  value={form.phone} onChange={set('phone')} required className={cls} />
              )}
            </Field>
          </Section>

          <Section title="Access" icon={KeyRound} cols={1}>
            <div className="flex flex-col gap-1.5">
              <RolePicker value={form.role} onChange={(r) => setForm((f) => ({ ...f, role: r }))} disabled={isSelf} />
              {isSelf && <p className="text-[11px] text-ink-faint">You cannot change your own role.</p>}
            </div>
          </Section>
        </div>

        <ModalFooter
          onClose={onClose}
          submitLabel="Save changes"
          saving={saving}
          disabled={!dirty}
          note={dirty ? 'You have unsaved changes' : 'No changes yet'}
          noteTone={dirty ? 'text-amber-600' : 'text-ink-faint'}
        />
      </form>
    </ModalShell>
  )
}

// ── Add User Modal ─────────────────────────────────────────────
export function AddUserModal({ onClose, onSave }) {
  const { userRoles: roles, titles } = useMasters()
  const [form, setForm] = useState({
    title: '', userName: '', designation: '', role: ROLES.NODAL_OFFICER, email: '', phone: '',
  })
  const [saving, submit] = useSubmit(onSave, onClose)

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.title) return
    submit(form)
  }

  return (
    <ModalShell
      title="Add User"
      onClose={onClose}
      busy={saving}
      badge={
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cream/15 text-cream ring-2 ring-cream/25">
          <UserPlus size={20} strokeWidth={1.8} aria-hidden="true" />
        </span>
      }
      meta={<span>A link to set the password will be emailed to the user.</span>}
    >
      <form onSubmit={handleSubmit}>
        <div className="flex flex-col gap-4 px-5 py-5 sm:px-6">
          <Section title="Personal details" icon={IdCard}>
            <div className="grid grid-cols-[6.5rem_1fr] gap-3 sm:col-span-2">
              <Field label="Title" required>
                {(id, cls) => (
                  <select id={id} value={form.title} onChange={set('title')} required className={`${cls} cursor-pointer`}>
                    <option value="" disabled>Select</option>
                    {TITLES.map((t) => <option key={t}>{t}</option>)}
                  </select>
                )}
              </Field>
              <Field label="Name" required icon={User}>
                {(id, cls) => <input id={id} value={form.userName} onChange={set('userName')} required placeholder="Full name" className={cls} />}
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Field label="Designation" required icon={Briefcase}>
                {(id, cls) => <input id={id} value={form.designation} onChange={set('designation')} required placeholder="e.g. Section Officer" className={cls} />}
              </Field>
            </div>
          </Section>

          <Section title="Contact" icon={Contact}>
            <Field label="Email" required icon={Mail}>
              {(id, cls) => <input id={id} type="email" value={form.email} onChange={set('email')} required placeholder="name@example.gov.in" className={cls} />}
            </Field>
            <Field label="Mobile Number" required icon={Phone} prefix="+91">
              {(id, cls) => (
                <input id={id} type="tel" inputMode="numeric" pattern={PHONE_PATTERN} title="10-digit mobile number"
                  value={form.phone} onChange={set('phone')} required placeholder="98400 12345" className={cls} />
              )}
            </Field>
          </Section>

          <Section title="Access" icon={KeyRound} cols={1}>
            <RolePicker value={form.role} onChange={(r) => setForm((f) => ({ ...f, role: r }))} />
          </Section>
        </div>

        <ModalFooter onClose={onClose} submitLabel="Create user" saving={saving} note="Fields marked * are required" />
      </form>
    </ModalShell>
  )
}

// ── Shared shell ───────────────────────────────────────────────
function ModalShell({ title, badge, meta, onClose, busy, children }) {
  const titleId = useId()

  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape' && !busy) onClose() }
    window.addEventListener('keydown', handler)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', handler)
      document.body.style.overflow = prevOverflow
    }
  }, [onClose, busy])

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-[2px] sm:items-center"
      onClick={(e) => { if (e.target === e.currentTarget && !busy) onClose() }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl bg-ivory shadow-2xl sm:mx-3 sm:rounded-2xl"
      >
        {/* Header — dark band, clearly separate from the form */}
        <div className="relative overflow-hidden px-5 py-4 sm:px-6" style={headerBg}>
          {/* soft decorative circles */}
          <span className="pointer-events-none absolute -right-10 -top-14 h-40 w-40 rounded-full bg-cream/[0.06]" />
          <span className="pointer-events-none absolute -right-2 top-10 h-20 w-20 rounded-full bg-cream/[0.05]" />

          <div className="relative flex items-center gap-3.5">
            {badge}
            <div className="min-w-0 flex-1">
              <h3 id={titleId} className="text-lg font-semibold leading-tight text-cream">{title}</h3>
              {meta && <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-cream/75">{meta}</div>}
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={busy}
              aria-label="Close"
              className="self-start rounded-lg p-1.5 text-cream/70 transition-colors hover:bg-cream/15 hover:text-cream disabled:opacity-40"
            >
              <X size={18} strokeWidth={1.8} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="overflow-y-auto">{children}</div>
      </div>
    </div>
  )
}

function ModalFooter({ onClose, submitLabel, saving, disabled, note, noteTone = 'text-ink-faint' }) {
  return (
    <div className="sticky bottom-0 flex items-center gap-2 border-t border-ink/8 bg-ivory px-5 py-3 sm:px-6">
      {note && <p className={`mr-auto hidden text-xs sm:block ${noteTone}`}>{note}</p>}
      <button
        type="button"
        onClick={onClose}
        disabled={saving}
        className="ml-auto rounded-lg border border-ink/15 bg-white px-4 py-2 text-sm font-medium text-ink-dim transition-colors hover:bg-ink/5 hover:text-ink disabled:opacity-50 sm:ml-0"
      >
        Cancel
      </button>
      <button
        type="submit"
        disabled={saving || disabled}
        className="flex items-center gap-1.5 rounded-lg px-5 py-2 text-sm font-semibold text-cream shadow-sm transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
        style={headerBg}
      >
        {saving ? <Loader2 size={14} className="animate-spin" aria-hidden="true" /> : <Check size={14} strokeWidth={2.2} aria-hidden="true" />}
        {saving ? 'Saving…' : submitLabel}
      </button>
    </div>
  )
}