import { useState, useMemo, useEffect } from 'react'
import { UserPlus, Edit2, KeyRound } from 'lucide-react'
import DataTable, { Toggle } from '../components/DataTable'
import { EditUserModal, AddUserModal } from '../components/UserFormModal'
import { Alert, PageTitle, StatusBadge } from '../components/ui'
import { primaryBg } from '../components/styles'
import { listUsers, createUser, updateUser, setUserStatus, sendResetLink } from '../api/users'
import { useAuthStore } from '../stores/useAuthStore'
import { ROLES } from '../constants/roles'
import { useMasters } from '../stores/useMasterStore'

const ROLE_TONES = { [ROLES.SUPER_ADMIN]: 'danger', [ROLES.ADMIN]: 'warning', [ROLES.NODAL_OFFICER]: 'info' }

export default function UserList() {
  const { userRoles: roles, error: mastersError } = useMasters()
  const currentUserId = useAuthStore((s) => s.user?.id)
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [feedback, setFeedback] = useState({ type: null, text: '' })
  const [roleFilter, setRoleFilter] = useState('All')
  const [editTarget, setEditTarget] = useState(null)
  const [showAdd, setShowAdd] = useState(false)

  const report = (type, text) => setFeedback({ type, text })

  useEffect(() => {
    listUsers()
      .then(setUsers)
      .catch((err) => report('error', `Could not load users: ${err.message}`))
      .finally(() => setLoading(false))
  }, [])

  const replaceUser = (saved) => setUsers((prev) => prev.map((u) => (u.id === saved.id ? saved : u)))

  const handleRowUpdate = async (updated) => {
    const previous = users
    replaceUser(updated)
    try {
      replaceUser(await setUserStatus(updated.id, updated.active))
      report('success', `${updated.userName} is now ${updated.active ? 'active' : 'inactive'}.`)
    } catch (err) {
      setUsers(previous)
      report('error', `Could not update status: ${err.message}`)
    }
  }

  const handleSaveEdit = async (updated) => {
    try {
      replaceUser(
        await updateUser(updated.id, {
          userName: updated.userName,
          designation: updated.designation,
          email: updated.email,
          phone: updated.phone,
          role: updated.role,
        })
      )
      report('success', `Saved changes for ${updated.userName}.`)
    } catch (err) {
      report('error', `Could not save changes: ${err.message}`)
    }
  }

  const handleAddUser = async (form) => {
    try {
      const { inviteSent, ...created } = await createUser(form)
      setUsers((prev) => [...prev, created])
      report(
        inviteSent ? 'success' : 'warning',
        inviteSent
          ? `Created ${created.userName}. A link to set the password has been emailed to ${created.email}.`
          : `Created ${created.userName} (${created.email}), but no set-password email was sent (email may be turned off on this server).`
      )
    } catch (err) {
      report('error', `Could not add user: ${err.message}`)
    }
  }

  const handleSendResetLink = async (row) => {
    try {
      const { sent, message } = await sendResetLink(row.id)
      report(sent ? 'success' : 'warning', message)
    } catch (err) {
      report('error', `Could not send the reset link: ${err.message}`)
    }
  }

  const filtered = useMemo(() => (roleFilter === 'All' ? users : users.filter((u) => u.role === roleFilter)), [users, roleFilter])

  const columns = [
    { key: '_sno', label: 'S.No', sortable: false, noExport: true, render: (row) => <span className="text-ink-faint">{row._idx + 1}</span> },
    { key: 'userName', label: 'User Name', sortable: true },
    { key: 'designation', label: 'Designation', sortable: true },
    { key: 'role', label: 'Role', sortable: true, render: (row) => <StatusBadge tone={ROLE_TONES[row.role]}>{row.role}</StatusBadge> },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'phone', label: 'Phone', sortable: false },
    {
      key: '_edit',
      label: 'Edit',
      sortable: false,
      noExport: true,
      render: (row) => (
        <button
          onClick={() => setEditTarget(row)}
          className="rounded p-1 text-ink-dim transition-colors hover:bg-seal/10 hover:text-seal"
          title={`Edit ${row.userName}`}
          aria-label={`Edit ${row.userName}`}
        >
          <Edit2 size={14} strokeWidth={1.8} />
        </button>
      ),
    },
    {
      key: 'active',
      label: 'Status',
      sortable: true,
      render: (row, updateRow) => (
        <div className="flex items-center gap-2">
          {row.id === currentUserId ? (
            <span className="text-xs text-ink-faint">You</span>
          ) : (
            <Toggle
              checked={row.active}
              onChange={() => updateRow({ ...row, active: !row.active })}
              label={`Toggle status for ${row.userName}`}
            />
          )}
          <span className={`text-xs ${row.active ? 'text-sea' : 'text-ink-faint'}`}>{row.active ? 'Active' : 'Inactive'}</span>
        </div>
      ),
    },
    {
      key: '_reset',
      label: 'Reset Password',
      sortable: false,
      noExport: true,
      render: (row) => (
        <button
          onClick={() => handleSendResetLink(row)}
          disabled={!row.active}
          className="rounded p-1 text-ink-dim transition-colors hover:bg-amber-500/10 hover:text-amber-600 disabled:cursor-not-allowed disabled:opacity-40"
          title={row.active ? `Email a password reset link to ${row.userName}` : 'Activate the account first'}
          aria-label={`Email a password reset link to ${row.userName}`}
        >
          <KeyRound size={14} strokeWidth={1.8} />
        </button>
      ),
    },
  ]

  const roleSlot = (
    <div className="flex h-8 items-center gap-1.5 rounded border border-ink/12 bg-ivory px-2.5">
      <label htmlFor="role-filter" className="text-xs font-medium text-ink-faint">
        Role:
      </label>
      <select
        id="role-filter"
        value={roleFilter}
        onChange={(e) => setRoleFilter(e.target.value)}
        className="cursor-pointer bg-transparent text-xs font-semibold text-ink focus:outline-none"
      >
        <option value="All">All Roles</option>
        {roles.map((r) => (
          <option key={r}>{r}</option>
        ))}
      </select>
    </div>
  )

  const addUserBtn = (
    <button
      onClick={() => setShowAdd(true)}
      className="flex h-8 items-center gap-1.5 rounded border border-transparent px-3 text-xs font-semibold text-cream transition-opacity hover:opacity-90"
      style={primaryBg}
    >
      <UserPlus size={13} strokeWidth={1.8} aria-hidden="true" />
      Add User
    </button>
  )

  return (
    <section className="p-3 sm:p-5 lg:p-6">
      <PageTitle title="User Management" subtitle="Manage system users, roles and access" />

      <div className="rounded-xl border border-ink/10 bg-ivory p-3 shadow-sm sm:p-5">
        <Alert type="error" className="mb-3">
          {mastersError && `Could not load the role and title lists: ${mastersError}`}
        </Alert>
        <Alert type={feedback.type ?? 'info'} className="mb-3">
          {feedback.text}
        </Alert>
        {loading ? (
          <p className="py-8 text-center text-sm text-ink-dim">Loading users…</p>
        ) : (
          <DataTable
            title="User List"
            columns={columns}
            data={filtered}
            filterSlot={roleSlot}
            toolbarActions={addUserBtn}
            onRowUpdate={handleRowUpdate}
          />
        )}
      </div>

      {editTarget && (
        <EditUserModal
          user={editTarget}
          isSelf={editTarget.id === currentUserId}
          onClose={() => setEditTarget(null)}
          onSave={handleSaveEdit}
        />
      )}

      {showAdd && <AddUserModal onClose={() => setShowAdd(false)} onSave={handleAddUser} />}
    </section>
  )
}
