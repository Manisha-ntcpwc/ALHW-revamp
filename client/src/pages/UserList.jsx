import { useState, useMemo } from 'react'
import { UserPlus, Edit2, KeyRound } from 'lucide-react'
import DataTable, { Toggle } from '../components/DataTable'
import { EditUserModal, AddUserModal } from '../components/UserFormModal'
import { users as initialUsers } from '../data/userData'

export default function UserList() {
  const [users,       setUsers]       = useState(initialUsers)
  const [roleFilter,  setRoleFilter]  = useState('All')
  const [editTarget,  setEditTarget]  = useState(null)   // user row being edited
  const [showAdd,     setShowAdd]     = useState(false)

  const handleRowUpdate = (updated) => {
    setUsers((prev) => prev.map((u) => (u.id === updated.id ? { ...updated } : u)))
  }

  const handleSaveEdit = (updated) => {
    setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)))
  }

  const handleAddUser = (form) => {
    const newUser = {
      id:          users.length + 1,
      loginId:     `ALHW_${String(users.length + 1).padStart(2, '0')}`,
      userName:    `${form.title} ${form.userName}`.trim(),
      designation: form.designation,
      role:        form.role,
      email:       form.email,
      phone:       form.phone,
      active:      true,
    }
    setUsers((prev) => [...prev, newUser])
  }

  const filtered = useMemo(() => {
    return roleFilter === 'All' ? users : users.filter((u) => u.role === roleFilter)
  }, [users, roleFilter])

  const columns = [
    { key: '_sno',       label: 'S.No',           sortable: false, noExport: true,
      render: (row) => <span className="text-ink-faint">{row._idx + 1}</span> },
    { key: 'loginId',    label: 'Login ID',        sortable: true  },
    { key: 'userName',   label: 'User Name',       sortable: true  },
    { key: 'designation',label: 'Designation',     sortable: true  },
    { key: 'role',       label: 'Role',            sortable: true,
      render: (row) => (
        <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
          row.role === 'Nodal Officer' ? 'bg-seal/15 text-seal' : 'bg-brass/15 text-brass-dark'
        }`}>
          {row.role}
        </span>
      )
    },
    { key: 'email',   label: 'Email',          sortable: true  },
    { key: 'phone',   label: 'Phone',          sortable: false },
    { key: '_edit',   label: 'Edit',           sortable: false, noExport: true,
      render: (row) => (
        <button
          onClick={() => setEditTarget(row)}
          className="rounded p-1 text-ink-dim transition-colors hover:bg-seal/10 hover:text-seal"
          title="Edit"
        >
          <Edit2 size={14} strokeWidth={1.8} />
        </button>
      )
    },
    { key: 'active',  label: 'Status',         sortable: true,
      render: (row, updateRow) => (
        <div className="flex items-center gap-2">
          <Toggle
            checked={row.active}
            onChange={() => updateRow({ ...row, active: !row.active })}
            label={`Toggle status for ${row.userName}`}
          />
          <span className={`text-xs ${row.active ? 'text-sea' : 'text-ink-faint'}`}>
            {row.active ? 'Active' : 'Inactive'}
          </span>
        </div>
      )
    },
    { key: '_reset',  label: 'Reset Password', sortable: false, noExport: true,
      render: (row) => (
        <button
          onClick={() => alert(`Reset password for: ${row.userName}`)}
          className="rounded p-1 text-ink-dim transition-colors hover:bg-amber-500/10 hover:text-amber-600"
          title="Reset Password"
        >
          <KeyRound size={14} strokeWidth={1.8} />
        </button>
      )
    },
  ]

  const roleSlot = (
    <div className="flex h-8 items-center gap-1.5 rounded border border-ink/12 bg-ivory px-2.5">
      <span className="text-xs font-medium text-ink-faint">Role:</span>
      <select
        value={roleFilter}
        onChange={(e) => setRoleFilter(e.target.value)}
        className="bg-transparent text-xs font-semibold text-ink focus:outline-none cursor-pointer"
      >
        <option value="All">All Roles</option>
        <option value="Nodal Officer">Nodal Officer</option>
        <option value="Site Officer">Site Officer</option>
      </select>
    </div>
  )

  const addUserBtn = (
    <button
      onClick={() => setShowAdd(true)}
      className="flex h-8 items-center gap-1.5 rounded border border-transparent px-3 text-xs font-semibold text-cream transition-opacity hover:opacity-90"
      style={{ background: 'linear-gradient(90deg, var(--color-brown) 0%, var(--color-brown-deep) 100%)' }}
    >
      <UserPlus size={13} strokeWidth={1.8} />
      Add User
    </button>
  )

  return (
    <section className="p-3 sm:p-5 lg:p-6">
      <div className="mb-5">
        <h2 className="text-xl font-semibold text-ink">User Management</h2>
        <p className="text-sm text-ink-dim">Manage system users, roles and access</p>
      </div>

      <div className="rounded-xl border border-ink/10 bg-ivory p-3 shadow-sm sm:p-5">
        <DataTable
          title="User List"
          columns={columns}
          data={filtered}
          filterSlot={roleSlot}
          toolbarActions={addUserBtn}
          onRowUpdate={handleRowUpdate}
        />
      </div>

      {/* Edit modal */}
      {editTarget && (
        <EditUserModal
          user={editTarget}
          onClose={() => setEditTarget(null)}
          onSave={handleSaveEdit}
        />
      )}

      {/* Add modal */}
      {showAdd && (
        <AddUserModal
          onClose={() => setShowAdd(false)}
          onSave={handleAddUser}
        />
      )}
    </section>
  )
}
