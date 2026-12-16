import { useState, useEffect } from 'react'
import { Plus, Edit2, ChevronLeft, ChevronRight } from 'lucide-react'
import { Alert, PageTitle } from '../components/ui'
import { primaryBg } from '../components/styles'
import { Toggle } from '../components/DataTable'
import { useAuthStore } from '../stores/useAuthStore'
import { useMasterStore } from '../stores/useMasterStore'
import { listMaster, createMaster, updateMaster } from '../api/masters'

const PAGE_SIZE = 10

// key = the response key of GET /api/masters, same as MASTERS in the server model file
const MASTER_TYPES = [
  { key: 'fundingCategories', label: 'Funding Category' },
  { key: 'plans', label: 'Plan' },
  { key: 'divisions', label: 'Division' },
  { key: 'departments', label: 'Department' },
  { key: 'islands', label: 'Island' },
  { key: 'criticalities', label: 'Criticality' },
  { key: 'titles', label: 'Title' },
  { key: 'userRoles', label: 'Role' },
]

// Fields of the Add / Edit dialog, per master. Anything not listed gets just a name.
const FORM_FIELDS = {
  // As long as the columns they are saved in
  criticalities: [{ key: 'name', label: 'Criticality Name', required: true, maxLength: 40 }],
  titles: [{ key: 'name', label: 'Title Name', required: true, maxLength: 10 }],
  userRoles: [
    { key: 'name', label: 'Role Name', required: true, maxLength: 30 },
    { key: 'roleCode', label: 'Role Code', required: true, maxLength: 50, upper: true },
  ],
  islands: [
    { key: 'name', label: 'Island Name', required: true, maxLength: 200 },
    { key: 'islandGroupId', label: 'Island Group', type: 'select' },
  ],
}
const fieldsFor = (type, label) =>
  FORM_FIELDS[type] ?? [{ key: 'name', label: `${label} Name`, required: true, maxLength: 200 }]

const inputCls = 'h-8 rounded border border-ink/12 bg-ivory px-2 text-sm'
const modalInputCls = 'h-9 w-full rounded border border-ink/12 bg-ivory px-2 text-sm'

// Up to 5 page numbers around the current page
const pageNumbers = (page, totalPages) => {
  const start = Math.max(1, Math.min(page - 2, totalPages - 4))
  const end = Math.min(totalPages, start + 4)
  return Array.from({ length: end - start + 1 }, (_, i) => start + i)
}

// One dialog for both Add and Edit. `initial` is the row being edited (none when adding).
function MasterFormModal({ title, fields, groups, initial, onClose, onSave }) {
  const [values, setValues] = useState(() =>
    Object.fromEntries(fields.map((f) => [f.key, initial?.[f.key] ?? '']))
  )
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const setValue = (key, value) => setValues((v) => ({ ...v, [key]: value }))

  const submit = async (e) => {
    e.preventDefault()
    const body = {}
    for (const f of fields) {
      const raw = (values[f.key] ?? '').toString().trim()
      if (f.required && !raw) return setError(`${f.label} is required.`)
      body[f.key] = f.upper ? raw.toUpperCase() : raw
    }
    setSaving(true)
    setError('')
    try {
      await onSave(body)
    } catch (err) {
      setError(err.message)
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="w-full max-w-md rounded-xl border border-ink/10 bg-ivory p-5 shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="mb-4 text-base font-semibold text-ink">{title}</h2>
        <form onSubmit={submit} className="space-y-3">
          {fields.map((f, i) => (
            <div key={f.key}>
              <label htmlFor={`form-${f.key}`} className="mb-1 block text-xs font-medium text-ink-dim">
                {f.label}
                {f.required && <span className="text-red-600"> *</span>}
              </label>
              {f.type === 'select' ? (
                <select
                  id={`form-${f.key}`}
                  value={values[f.key] ?? ''}
                  onChange={(e) => setValue(f.key, e.target.value)}
                  className={modalInputCls}
                >
                  <option value="">None</option>
                  {groups
                    // keep the current group in the list even if it was switched off
                    .filter((g) => g.status || g.id === initial?.[f.key])
                    .map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.name}
                      </option>
                    ))}
                </select>
              ) : (
                <input
                  id={`form-${f.key}`}
                  autoFocus={i === 0}
                  value={values[f.key] ?? ''}
                  maxLength={f.maxLength}
                  onChange={(e) => setValue(f.key, f.upper ? e.target.value.toUpperCase() : e.target.value)}
                  className={modalInputCls}
                />
              )}
            </div>
          ))}

          {error && <p className="text-xs text-red-600">{error}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-9 rounded border border-ink/12 px-4 text-xs font-semibold text-ink-dim hover:bg-ink/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="h-9 rounded px-4 text-xs font-semibold text-cream hover:opacity-90 disabled:opacity-60"
              style={primaryBg}
            >
              {saving ? 'Saving…' : initial ? 'Update' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function MasterManagementPage() {
  const userId = useAuthStore((s) => s.user?.id)

  const [type, setType] = useState(MASTER_TYPES[0].key)
  const [rows, setRows] = useState([])
  const [groups, setGroups] = useState([]) // island groups
  const [loading, setLoading] = useState(true)
  const [feedback, setFeedback] = useState({ type: null, text: '' })
  const [showAdd, setShowAdd] = useState(false)
  const [editRow, setEditRow] = useState(null) // the row open in the Edit dialog
  const [page, setPage] = useState(1)

  const report = (t, text) => setFeedback({ type: t, text })
  const label = MASTER_TYPES.find((m) => m.key === type).label
  const isIsland = type === 'islands'
  const showCode = type === 'userRoles'
  const columnCount = 4 + (isIsland ? 1 : 0) + (showCode ? 1 : 0)

  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const firstIndex = (currentPage - 1) * PAGE_SIZE
  const pageRows = rows.slice(firstIndex, firstIndex + PAGE_SIZE)

  useEffect(() => {
    setLoading(true)
    setEditRow(null)
    setShowAdd(false)
    setPage(1)
    const requests = [listMaster(type)]
    if (isIsland) requests.push(listMaster('islandGroups'))
    Promise.all(requests)
      .then(([list, groupList]) => {
        setRows(list)
        if (groupList) setGroups(groupList)
      })
      .catch((err) => report('error', `Could not load ${label}: ${err.message}`))
      .finally(() => setLoading(false))
  }, [type]) // eslint-disable-line react-hooks/exhaustive-deps

  const groupName = (id) => groups.find((g) => g.id === id)?.name

  const invalidateMasters = useMasterStore((s) => s.invalidate)
  const replaceRow = (saved) => {
    setRows((prev) => prev.map((r) => (r.id === saved.id ? saved : r)))
    invalidateMasters()
  }

  // Status toggle: errors show at the top of the card
  const toggleStatus = async (row) => {
    try {
      replaceRow(await updateMaster(type, row.id, { status: !row.status, userId }))
    } catch (err) {
      report('error', `Could not save: ${err.message}`)
    }
  }

  // The dialog's handlers throw on error: the dialog shows it and stays open
  const normalise = (values) => {
    const body = { ...values, userId }
    if ('islandGroupId' in body) body.islandGroupId = body.islandGroupId ? Number(body.islandGroupId) : null
    return body
  }

  const handleAdd = async (values) => {
    const created = await createMaster(type, { ...normalise(values), sortOrder: rows.length + 1 })
    setRows((prev) => [...prev, created])
    invalidateMasters()
    setPage(Math.ceil((rows.length + 1) / PAGE_SIZE)) // show the page with the new row
    setShowAdd(false)
    report('success', `Added "${created.name}".`)
  }

  const handleEdit = async (values) => {
    const saved = await updateMaster(type, editRow.id, normalise(values))
    replaceRow(saved)
    setEditRow(null)
    report('success', `Updated "${saved.name}".`)
  }

  const pageBtnCls = (active) =>
    `flex h-8 min-w-8 items-center justify-center rounded border px-2 text-xs font-semibold transition-colors ${
      active ? 'border-transparent text-cream' : 'border-ink/12 text-ink-dim hover:bg-ink/5'
    }`

  return (
    <section className="p-3 sm:p-5 lg:p-6">
      <PageTitle title="Master Management" subtitle="Manage the choices used in the project form" />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <label htmlFor="master-type" className="text-sm font-medium text-ink-dim">
          Master:
        </label>
        <select
          id="master-type"
          value={type}
          onChange={(e) => setType(e.target.value)}
          className={`${inputCls} h-9 font-semibold`}
        >
          {MASTER_TYPES.map((m) => (
            <option key={m.key} value={m.key}>
              {m.label}
            </option>
          ))}
        </select>
      </div>

      <div className="rounded-xl border border-ink/10 bg-ivory p-3 shadow-sm sm:p-5">
        <Alert type={feedback.type ?? 'info'} className="mb-3">
          {feedback.text}
        </Alert>

        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-ink">{label} List</h2>
          <button
            onClick={() => setShowAdd(true)}
            className="flex h-9 items-center gap-1.5 rounded px-3 text-xs font-semibold text-cream hover:opacity-90"
            style={primaryBg}
          >
            <Plus size={14} strokeWidth={1.8} aria-hidden="true" />
            Add {label}
          </button>
        </div>

        {loading ? (
          <p className="py-8 text-center text-sm text-ink-dim">Loading…</p>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-ink/10 text-xs uppercase text-ink-faint">
                    <th className="px-3 py-2">S.No</th>
                    <th className="px-3 py-2">{label} Name</th>
                    {showCode && <th className="px-3 py-2">Role Code</th>}
                    {isIsland && <th className="px-3 py-2">Island Group</th>}
                    <th className="px-3 py-2">Status</th>
                    <th className="px-3 py-2">Edit</th>
                  </tr>
                </thead>
                <tbody>
                  {pageRows.map((row, i) => (
                    <tr key={row.id} className="border-b border-ink/5">
                      <td className="px-3 py-2 text-ink-faint">{firstIndex + i + 1}</td>
                      <td className="px-3 py-2">{row.name}</td>
                      {showCode && <td className="px-3 py-2">{row.roleCode ?? '-'}</td>}
                      {isIsland && <td className="px-3 py-2">{groupName(row.islandGroupId) ?? '-'}</td>}
                      <td className="px-3 py-2">
                        <Toggle checked={row.status} onChange={() => toggleStatus(row)} label={`Toggle ${row.name}`} />
                      </td>
                      <td className="px-3 py-2">
                        <button
                          onClick={() => setEditRow(row)}
                          className="rounded p-1 text-ink-dim hover:bg-seal/10 hover:text-seal"
                          aria-label={`Edit ${row.name}`}
                        >
                          <Edit2 size={14} strokeWidth={1.8} />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {rows.length === 0 && (
                    <tr>
                      <td colSpan={columnCount} className="px-3 py-8 text-center text-ink-dim">
                        No entries yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {rows.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-ink-dim">
                  Showing {firstIndex + 1} to {Math.min(firstIndex + PAGE_SIZE, rows.length)} of {rows.length}
                </p>

                {totalPages > 1 && (
                  <nav aria-label="Pagination" className="flex items-center gap-1">
                    <button
                      onClick={() => setPage(currentPage - 1)}
                      disabled={currentPage === 1}
                      className={`${pageBtnCls(false)} disabled:cursor-not-allowed disabled:opacity-40`}
                      aria-label="Previous page"
                    >
                      <ChevronLeft size={14} strokeWidth={1.8} />
                    </button>
                    {pageNumbers(currentPage, totalPages).map((n) => (
                      <button
                        key={n}
                        onClick={() => setPage(n)}
                        aria-current={n === currentPage ? 'page' : undefined}
                        className={pageBtnCls(n === currentPage)}
                        style={n === currentPage ? primaryBg : undefined}
                      >
                        {n}
                      </button>
                    ))}
                    <button
                      onClick={() => setPage(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      className={`${pageBtnCls(false)} disabled:cursor-not-allowed disabled:opacity-40`}
                      aria-label="Next page"
                    >
                      <ChevronRight size={14} strokeWidth={1.8} />
                    </button>
                  </nav>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {showAdd && (
        <MasterFormModal
          key={`add-${type}`}
          title={`Add ${label}`}
          fields={fieldsFor(type, label)}
          groups={groups}
          onClose={() => setShowAdd(false)}
          onSave={handleAdd}
        />
      )}

      {editRow && (
        <MasterFormModal
          key={`edit-${type}-${editRow.id}`}
          title={`Edit ${label}`}
          fields={fieldsFor(type, label)}
          groups={groups}
          initial={editRow}
          onClose={() => setEditRow(null)}
          onSave={handleEdit}
        />
      )}
    </section>
  )
}