import { useState, useEffect } from 'react'
import { X } from 'lucide-react'
import { ROLES } from '../constants/roles'
import { useMasters, withCurrent } from '../stores/useMasterStore'

function Field({ label, required, children }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-sm font-medium text-ink">
        {label}
        {required && <span className="ml-0.5 text-red-500">*</span>}
      </label>
      {children}
    </div>
  )
}

const inputCls =
  'h-9 w-full rounded border border-ink/15 bg-white px-3 text-sm text-ink placeholder-ink-faint focus:border-seal focus:outline-none focus:ring-1 focus:ring-seal/40'

const selectCls =
  'h-9 w-full rounded border border-ink/15 bg-white px-3 text-sm text-ink focus:border-seal focus:outline-none focus:ring-1 focus:ring-seal/40 cursor-pointer'

// ── Edit User Modal ────────────────────────────────────────────
export function EditUserModal({ user, isSelf = false, onClose, onSave }) {
  const { userRoles: roles } = useMasters()
  const [form, setForm] = useState({
    userName:    user?.userName    ?? '',
    designation: user?.designation ?? '',
    email:       user?.email       ?? '',
    phone:       user?.phone       ?? '',
    role:        user?.role        ?? ROLES.NODAL_OFFICER,
  })

  useEffect(() => {
    setForm({
      userName:    user?.userName    ?? '',
      designation: user?.designation ?? '',
      email:       user?.email       ?? '',
      phone:       user?.phone       ?? '',
      role:        user?.role        ?? ROLES.NODAL_OFFICER,
    })
  }, [user])

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const handleSubmit = (e) => {
    e.preventDefault()
    onSave({ ...user, ...form })
    onClose()
  }

  if (!user) return null

  return (
    <ModalShell title="Edit User" onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="grid grid-cols-1 gap-x-5 gap-y-4 sm:grid-cols-2">
          <Field label="Name" required>
            <input value={form.userName} onChange={set('userName')} required className={inputCls} />
          </Field>
          <Field label="Designation" required>
            <input value={form.designation} onChange={set('designation')} required className={inputCls} />
          </Field>
          <Field label="Email" required>
            <input type="email" value={form.email} onChange={set('email')} required className={inputCls} />
          </Field>
          <Field label="Mobile Number" required>
            <input value={form.phone} onChange={set('phone')} required className={inputCls} />
          </Field>
          <Field label="Role" required>
            <select value={form.role} onChange={set('role')} disabled={isSelf} className={selectCls}>
              {withCurrent(roles, form.role).map((r) => <option key={r}>{r}</option>)}
            </select>
          </Field>
        </div>
        <ModalFooter onClose={onClose} submitLabel="Update" />
      </form>
    </ModalShell>
  )
}

// ── Add User Modal ─────────────────────────────────────────────
export function AddUserModal({ onClose, onSave }) {
  const { userRoles: roles, titles } = useMasters()
  const [form, setForm] = useState({
    title:       '',
    userName:    '',
    designation: '',
    role:        ROLES.NODAL_OFFICER,
    email:       '',
    phone:       '',
  })

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.title) return
    onSave(form)
    onClose()
  }

  return (
    <ModalShell title="Add User" onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="grid grid-cols-1 gap-x-5 gap-y-4 sm:grid-cols-2">
          <Field label="Title" required>
            <select value={form.title} onChange={set('title')} required className={selectCls}>
              <option value="">--Select Title--</option>
              {titles.map((t) => <option key={t}>{t}</option>)}
            </select>
          </Field>
          <Field label="Name" required>
            <input value={form.userName} onChange={set('userName')} required className={inputCls} />
          </Field>
          <Field label="Designation" required>
            <input value={form.designation} onChange={set('designation')} required className={inputCls} />
          </Field>
          <Field label="Role" required>
            <select value={form.role} onChange={set('role')} className={selectCls}>
              {withCurrent(roles, form.role).map((r) => <option key={r}>{r}</option>)}
            </select>
          </Field>
          <Field label="Email" required>
            <input type="email" value={form.email} onChange={set('email')} required className={inputCls} />
          </Field>
          <Field label="Mobile Number" required>
            <input value={form.phone} onChange={set('phone')} required className={inputCls} />
          </Field>
        </div>
        <ModalFooter onClose={onClose} submitLabel="Submit" />
      </form>
    </ModalShell>
  )
}

// ── Shared shell ───────────────────────────────────────────────
function ModalShell({ title, onClose, children }) {
  // close on Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px]"
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="relative mx-3 w-full max-w-lg rounded-xl bg-ivory shadow-2xl sm:mx-0">
        {/* Header */}
        <div
          className="flex items-center justify-between rounded-t-xl px-6 py-4"
          style={{ background: 'linear-gradient(90deg, var(--color-brown) 0%, var(--color-brown-deep) 100%)' }}
        >
          <h3 className="text-base font-semibold text-cream">{title}</h3>
          <button
            onClick={onClose}
            className="rounded p-1 text-cream/60 transition-colors hover:bg-cream/10 hover:text-cream"
          >
            <X size={18} strokeWidth={1.8} />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  )
}

function ModalFooter({ onClose, submitLabel }) {
  return (
    <div className="flex justify-end gap-2 border-t border-ink/8 pt-4">
      <button
        type="submit"
        className="rounded px-5 py-2 text-sm font-semibold text-cream transition-opacity hover:opacity-90"
        style={{ background: 'linear-gradient(90deg, var(--color-brown) 0%, var(--color-brown-deep) 100%)' }}
      >
        {submitLabel}
      </button>
      <button
        type="button"
        onClick={onClose}
        className="rounded bg-red-500 px-5 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90"
      >
        Cancel
      </button>
    </div>
  )
}
