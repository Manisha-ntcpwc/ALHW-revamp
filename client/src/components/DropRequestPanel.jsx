import { useState } from 'react'
import { raiseDropRequest } from '../api/projects'
import { canDecideDropRequest, canRaiseDropRequest } from '../constants/roles'
import { DROP_REQUEST_TONES } from '../lib/projectStatus'
import DropDecisionForm from './DropDecisionForm'
import { Alert, Button, Card, Field, StatusBadge } from './ui'
import { textareaCls } from './styles'
import { formatDateTime } from '../lib/format'

function RaiseRequestForm({ projectId, onRaised }) {
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (reason.trim().length < 10) {
      setError('Please give a reason of at least 10 characters.')
      return
    }
    setSaving(true)
    setError('')
    try {
      await raiseDropRequest(projectId, reason.trim())
      setReason('')
      onRaised()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <p className="text-sm text-ink-dim">
        If this project should no longer be pursued, raise a drop request. An Admin reviews it; once approved the project is
        marked Dropped and locked.
      </p>
      <Alert type="error">{error}</Alert>
      <Field label="Reason for dropping" required>
        {(id) => (
          <textarea id={id} value={reason} onChange={(e) => setReason(e.target.value)} maxLength={1000} required className={textareaCls} />
        )}
      </Field>
      <div className="flex justify-end">
        <Button type="submit" variant="danger" loading={saving}>
          Raise Drop Request
        </Button>
      </div>
    </form>
  )
}

function RequestHistory({ requests }) {
  if (!requests.length) return <p className="text-sm text-ink-faint">No drop requests for this project.</p>
  return (
    <ol className="flex flex-col gap-3">
      {requests.map((r) => (
        <li key={r.id} className="rounded-lg border border-ink/10 bg-slate/60 p-3 text-sm">
          <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
            <StatusBadge tone={DROP_REQUEST_TONES[r.status]}>{r.status}</StatusBadge>
            <span className="text-xs text-ink-faint">{formatDateTime(r.createdAt)}</span>
          </div>
          <p className="text-ink">{r.reason}</p>
          <p className="mt-1 text-xs text-ink-faint">Raised by {r.requester?.userName ?? '-'}</p>
          {r.decider && (
            <p className="mt-1 text-xs text-ink-dim">
              {r.status} by {r.decider.userName} on {formatDateTime(r.decidedAt)}
              {r.decisionRemarks ? ` - “${r.decisionRemarks}”` : ''}
            </p>
          )}
        </li>
      ))}
    </ol>
  )
}

// The drop part of the project page: raise (Nodal Officer), decide (Admin), history
export default function DropRequestPanel({ project, requests, user, onChanged }) {
  const pending = requests.find((r) => r.status === 'Pending')
  const isActive = project.status !== 'Dropped'

  let action = null
  if (pending && canDecideDropRequest(user)) {
    action = <DropDecisionForm request={pending} onDecided={onChanged} />
  } else if (pending) {
    action = <Alert type="info">A drop request is awaiting an Admin&apos;s decision.</Alert>
  } else if (isActive && canRaiseDropRequest(user)) {
    action = <RaiseRequestForm projectId={project.id} onRaised={onChanged} />
  }

  return (
    <Card title="Drop Project">
      <div className="flex flex-col gap-5">
        {action}
        <div>
          <h4 className="mb-2 text-sm font-semibold text-ink">Request history</h4>
          <RequestHistory requests={requests} />
        </div>
      </div>
    </Card>
  )
}
