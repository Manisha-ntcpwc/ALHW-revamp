import { useState } from 'react'
import { formatDate, formatDateTime } from '../../lib/format'
import { Modal, WbButton, WbField, WbTable, wbInput } from './workbenchUi'

const range = (start, end) => (
  <span className="whitespace-nowrap">
    {formatDate(start)} – {formatDate(end)}
  </span>
)

// revisions: those of one sub-stage, oldest first
export function PlannedDateHistoryModal({ name, revisions, onClose }) {
  return (
    <Modal
      title="Planned date history"
      subtitle={name}
      onClose={onClose}
      size="max-w-3xl"
      footer={<WbButton variant="secondary" onClick={onClose}>Close</WbButton>}
    >
      <WbTable
        columns={[
          { key: 'sl', label: 'Sl. No.', render: (_, i) => i + 1 },
          { key: 'previous', label: 'Previous Dates', render: (r) => range(r.previousStart, r.previousEnd) },
          { key: 'revised', label: 'Revised Dates', render: (r) => range(r.revisedStart, r.revisedEnd) },
          { key: 'remarks', label: 'Remarks' },
          { key: 'at', label: 'Revised On', render: (r) => formatDateTime(r.createdAt) },
          { key: 'by', label: 'Revised By', render: (r) => r.user?.userName ?? '-' },
        ]}
        rows={revisions}
        empty="The planned dates have not been revised."
      />
    </Modal>
  )
}

// current: the saved { plannedStart, plannedEnd }. Either date or both can be
// revised; one left empty stays as it is. onRevise saves and may throw, which
// is shown here.
export function RevisePlannedDatesModal({ name, current, onRevise, onClose }) {
  const [form, setForm] = useState({ plannedStart: '', plannedEnd: '', remarks: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const save = async () => {
    const plannedStart = form.plannedStart || current.plannedStart
    const plannedEnd = form.plannedEnd || current.plannedEnd
    const remarks = form.remarks.trim()
    if (!form.plannedStart && !form.plannedEnd) return setError('Give a revised start date or end date.')
    if (plannedStart === current.plannedStart && plannedEnd === current.plannedEnd) return setError('The revised dates are the same as the current ones.')
    if (plannedStart && plannedEnd && plannedEnd < plannedStart) {
      return setError(`The end date (${formatDate(plannedEnd)}) cannot be before the start date (${formatDate(plannedStart)}).`)
    }
    if (!remarks) return setError('Give a remark for the revision.')
    setError('')
    setBusy(true)
    try {
      await onRevise({ plannedStart: form.plannedStart || undefined, plannedEnd: form.plannedEnd || undefined, remarks })
    } catch (e) {
      setError(e.message)
      setBusy(false)
    }
  }

  return (
    <Modal
      title={`Revise planned dates: ${name}`}
      subtitle="Fill only the date you want to change. A date left empty stays as it is."
      onClose={onClose}
      footer={
        <>
          <WbButton variant="secondary" onClick={onClose}>Cancel</WbButton>
          <WbButton variant="success" onClick={save} disabled={busy}>{busy ? 'Saving…' : 'Revise'}</WbButton>
        </>
      }
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <WbField label="Revised Start Date" hint={`Current: ${formatDate(current.plannedStart)}`}>
          {(id) => <input id={id} type="date" value={form.plannedStart} onChange={set('plannedStart')} className={wbInput} />}
        </WbField>
        <WbField label="Revised End Date" hint={`Current: ${formatDate(current.plannedEnd)}`}>
          {(id) => <input id={id} type="date" min={form.plannedStart || current.plannedStart || undefined} value={form.plannedEnd} onChange={set('plannedEnd')} className={wbInput} />}
        </WbField>
      </div>
      <WbField label="Remarks" required>
        {(id) => <input id={id} value={form.remarks} maxLength={300} onChange={set('remarks')} className={wbInput} />}
      </WbField>
      {error && <p role="alert" className="text-xs font-semibold text-red-600">{error}</p>}
    </Modal>
  )
}
