import { useState } from 'react'
import { UserCircle2 } from 'lucide-react'
import { updateProfile, changePassword } from '../api/profile'
import { useAuthStore } from '../stores/useAuthStore'
import { useMasters, withCurrent } from '../stores/useMasterStore'
import PasswordRules from '../components/PasswordRules'
import { Alert, Button, Card, Field, PageTitle, PasswordInput, StatusBadge } from '../components/ui'
import { inputCls } from '../components/styles'
import { formatDateTime } from '../lib/format'
import { meetsPasswordPolicy } from '../lib/passwordPolicy'

function ReadOnly({ label, children }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-ink-faint">{label}</dt>
      <dd className="mt-0.5 text-sm text-ink">{children || '-'}</dd>
    </div>
  )
}

function DetailsForm({ user }) {
  const { titles } = useMasters()
  const setUser = useAuthStore((s) => s.setUser)
  const [form, setForm] = useState({
    title: user.title ?? '',
    userName: user.userName ?? '',
    designation: user.designation ?? '',
    phone: user.phone ?? '',
  })
  const [status, setStatus] = useState({ type: null, text: '' })
  const [saving, setSaving] = useState(false)

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setStatus({ type: null, text: '' })
    try {
      setUser(await updateProfile(form))
      setStatus({ type: 'success', text: 'Your details have been saved.' })
    } catch (err) {
      setStatus({ type: 'error', text: err.message })
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card title="My Details">
      <dl className="mb-5 grid grid-cols-1 gap-4 rounded-lg bg-slate p-4 sm:grid-cols-2">
        <ReadOnly label="Role">
          <StatusBadge tone="info">{user.role}</StatusBadge>
        </ReadOnly>
        <ReadOnly label="Email">{user.email}</ReadOnly>
        <ReadOnly label="Last sign-in">{formatDateTime(user.lastLoginAt)}</ReadOnly>
      </dl>
      <p className="mb-4 text-xs text-ink-faint">Email and role are managed by the Super Admin.</p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Alert type={status.type ?? 'info'}>{status.text}</Alert>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-[120px_1fr]">
          <Field label="Title">
            {(id) => (
              <select id={id} value={form.title} onChange={set('title')} className={inputCls}>
                {['', ...withCurrent(titles, form.title)].map((t) => (
                  <option key={t} value={t}>
                    {t || '-'}
                  </option>
                ))}
              </select>
            )}
          </Field>
          <Field label="Name" required>
            {(id) => <input id={id} value={form.userName} onChange={set('userName')} required maxLength={120} className={inputCls} />}
          </Field>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Designation">
            {(id) => <input id={id} value={form.designation} onChange={set('designation')} maxLength={150} className={inputCls} />}
          </Field>
          <Field label="Mobile Number">
            {(id) => (
              <input id={id} type="tel" value={form.phone} onChange={set('phone')} maxLength={20} autoComplete="tel" className={inputCls} />
            )}
          </Field>
        </div>
        <div className="flex justify-end">
          <Button type="submit" loading={saving}>
            Save Details
          </Button>
        </div>
      </form>
    </Card>
  )
}

const EMPTY_PASSWORDS = { currentPassword: '', newPassword: '', confirmPassword: '' }

function ChangePasswordForm() {
  const [form, setForm] = useState(EMPTY_PASSWORDS)
  const [status, setStatus] = useState({ type: null, text: '' })
  const [saving, setSaving] = useState(false)

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!meetsPasswordPolicy(form.newPassword)) {
      setStatus({ type: 'error', text: 'The new password does not meet all the requirements.' })
      return
    }
    if (form.newPassword !== form.confirmPassword) {
      setStatus({ type: 'error', text: 'The new passwords do not match.' })
      return
    }
    setSaving(true)
    setStatus({ type: null, text: '' })
    try {
      const { message } = await changePassword(form)
      setForm(EMPTY_PASSWORDS)
      setStatus({ type: 'success', text: message })
    } catch (err) {
      setStatus({ type: 'error', text: err.message })
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card title="Reset Password">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Alert type={status.type ?? 'info'}>{status.text}</Alert>
        <Field label="Current Password" required>
          {(id) => <PasswordInput id={id} value={form.currentPassword} onChange={set('currentPassword')} autoComplete="current-password" />}
        </Field>
        <Field label="New Password" required>
          {(id) => <PasswordInput id={id} value={form.newPassword} onChange={set('newPassword')} autoComplete="new-password" />}
        </Field>
        <PasswordRules password={form.newPassword} />
        <Field label="Confirm New Password" required>
          {(id) => <PasswordInput id={id} value={form.confirmPassword} onChange={set('confirmPassword')} autoComplete="new-password" />}
        </Field>
        <p className="text-xs text-ink-faint">Changing the password signs you out everywhere else; this tab stays signed in.</p>
        <div className="flex justify-end">
          <Button type="submit" loading={saving}>
            Change Password
          </Button>
        </div>
      </form>
    </Card>
  )
}

export default function ProfilePage() {
  const user = useAuthStore((s) => s.user)

  return (
    <section className="p-3 sm:p-5 lg:p-6">
      <PageTitle
        title="My Profile"
        subtitle="Your account details and password"
        actions={<UserCircle2 size={28} strokeWidth={1.4} className="text-ink-faint" aria-hidden="true" />}
      />
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <DetailsForm key={user.id} user={user} />
        <ChangePasswordForm />
      </div>
    </section>
  )
}
