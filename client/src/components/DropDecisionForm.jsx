import { useId, useState } from 'react'
import { decideDropRequest } from '../api/projects'
import { Alert, Button } from './ui'
import { textareaCls } from './styles'

// Approve or reject a pending drop request (canDecideDropRequest)
export default function DropDecisionForm({ request, onDecided }) {
  const remarksId = useId()
  const [remarks, setRemarks] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(null)

  const decide = async (decision) => {
    if (decision === 'reject' && !remarks.trim()) {
      setError('Give a reason for rejecting the request.')
      return
    }
    setBusy(decision)
    setError('')
    try {
      await decideDropRequest(request.id, { decision, remarks: remarks.trim() })
      onDecided(decision)
    } catch (err) {
      setError(err.message)
      setBusy(null)
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
        <p className="font-semibold">Drop request awaiting your decision</p>
        <p className="mt-1">{request.reason}</p>
        <p className="mt-1 text-xs">Raised by {request.requester?.userName ?? '-'}</p>
      </div>
      <Alert type="error">{error}</Alert>
      <label htmlFor={remarksId} className="sr-only">
        Decision remarks
      </label>
      <textarea
        id={remarksId}
        value={remarks}
        onChange={(e) => setRemarks(e.target.value)}
        maxLength={1000}
        placeholder="Remarks (required to reject)"
        className={textareaCls}
      />
      <div className="flex justify-end gap-2">
        <Button type="button" variant="secondary" loading={busy === 'reject'} disabled={!!busy} onClick={() => decide('reject')}>
          Reject
        </Button>
        <Button type="button" variant="danger" loading={busy === 'approve'} disabled={!!busy} onClick={() => decide('approve')}>
          Approve &amp; Drop
        </Button>
      </div>
    </div>
  )
}
