import { useState } from 'react'
import { raiseDropRequest } from '../api/projects'
import DropDecisionForm from './DropDecisionForm'
import { Modal } from './project/workbenchUi'
import { Alert, Button, Field } from './ui'
import { textareaCls } from './styles'

const projectLine = (project) => `${project.projectCode} - ${project.name}`

// Asks to drop a project. onRaised runs after the request is saved.
export function RaiseDropModal({ project, onRaised, onClose }) {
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
      await raiseDropRequest(project.id, reason.trim())
      onRaised()
    } catch (err) {
      setError(err.message)
      setSaving(false)
    }
  }

  return (
    <Modal title="Request to drop project" subtitle={projectLine(project)} onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <p className="text-sm text-ink-dim">Once the request is approved, the project is marked Dropped and can no longer be edited.</p>
        <Alert type="error">{error}</Alert>
        <Field label="Reason for dropping" required>
          {(id) => <textarea id={id} value={reason} onChange={(e) => setReason(e.target.value)} maxLength={1000} required autoFocus className={textareaCls} />}
        </Field>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="danger" loading={saving}>
            Submit Request
          </Button>
        </div>
      </form>
    </Modal>
  )
}

// Approves or rejects a pending request: { id, reason, requester }.
// onDecided gets 'approve' or 'reject'.
export function ReviewDropModal({ project, request, onDecided, onClose }) {
  return (
    <Modal title="Review drop request" subtitle={projectLine(project)} onClose={onClose}>
      <DropDecisionForm request={request} onDecided={onDecided} />
    </Modal>
  )
}
