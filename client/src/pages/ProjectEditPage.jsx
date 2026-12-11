import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Loader2 } from 'lucide-react'
import { getProject, updateProject, listDropRequests } from '../api/projects'
import { useAuthStore } from '../stores/useAuthStore'
import { useProjectStore } from '../stores/useProjectStore'
import { Alert, Button, Card, Field, PageTitle, StatusBadge } from '../components/ui'
import { inputCls, textareaCls } from '../components/styles'
import { formatDateTime } from '../lib/format'
import DropRequestPanel from '../components/DropRequestPanel'
import { CRITICALITY_LEVELS, PROJECT_STAGES, projectStatus } from '../lib/projectStatus'

const toForm = (p) => ({
  name: p.name ?? '',
  cost: p.cost ?? '',
  stage: p.stage ?? '',
  criticality: p.criticality ?? '',
  location: p.location ?? '',
  physicalProgress: p.physicalProgress ?? '',
  financialProgress: p.financialProgress ?? '',
  targetCompletionDate: p.targetCompletionDate ?? '',
  remarks: p.remarks ?? '',
})

function ProjectForm({ project, onSaved }) {
  const readOnly = project.status === 'Dropped'
  const [form, setForm] = useState(() => toForm(project))
  const [status, setStatus] = useState({ type: null, text: '' })
  const [saving, setSaving] = useState(false)

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setStatus({ type: null, text: '' })
    try {
      const saved = await updateProject(project.id, form)
      onSaved(saved)
      setForm(toForm(saved))
      setStatus({ type: 'success', text: 'Project details saved.' })
    } catch (err) {
      setStatus({ type: 'error', text: err.message })
    } finally {
      setSaving(false)
    }
  }

  const percentInput = (key) => (id) => (
    <input id={id} type="number" min={0} max={100} step={1} value={form[key]} onChange={set(key)} disabled={readOnly} className={inputCls} />
  )

  return (
    <Card title="Project Details">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Alert type={status.type ?? 'info'}>{status.text}</Alert>
        <Field label="Project Name" required>
          {(id) => (
            <textarea id={id} value={form.name} onChange={set('name')} required maxLength={500} disabled={readOnly} className={textareaCls} />
          )}
        </Field>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Cost (₹ Crore)" required>
            {(id) => (
              <input id={id} type="number" min={0} step="0.01" value={form.cost} onChange={set('cost')} required disabled={readOnly} className={inputCls} />
            )}
          </Field>
          <Field label="Location">
            {(id) => <input id={id} value={form.location} onChange={set('location')} maxLength={150} disabled={readOnly} className={inputCls} />}
          </Field>
          <Field label="Project Stage" required>
            {(id) => (
              <select id={id} value={form.stage} onChange={set('stage')} disabled={readOnly} className={inputCls}>
                {PROJECT_STAGES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            )}
          </Field>
          <Field label="Criticality" required>
            {(id) => (
              <select id={id} value={form.criticality} onChange={set('criticality')} disabled={readOnly} className={inputCls}>
                {CRITICALITY_LEVELS.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            )}
          </Field>
          <Field label="Physical Progress (%)">{percentInput('physicalProgress')}</Field>
          <Field label="Financial Progress (%)">{percentInput('financialProgress')}</Field>
          <Field label="Target Completion Date">
            {(id) => (
              <input id={id} type="date" value={form.targetCompletionDate} onChange={set('targetCompletionDate')} disabled={readOnly} className={inputCls} />
            )}
          </Field>
        </div>
        <Field label="Remarks">
          {(id) => <textarea id={id} value={form.remarks} onChange={set('remarks')} maxLength={1000} disabled={readOnly} className={textareaCls} />}
        </Field>
        {project.editor && (
          <p className="text-xs text-ink-faint">
            Last updated by {project.editor.userName} ({project.editor.loginId}) on {formatDateTime(project.updatedAt)}
          </p>
        )}
        {!readOnly && (
          <div className="flex justify-end gap-2">
            <Button type="submit" loading={saving}>
              Save Changes
            </Button>
          </div>
        )}
      </form>
    </Card>
  )
}

export default function ProjectEditPage() {
  const { id } = useParams()
  const user = useAuthStore((s) => s.user)
  const upsertProject = useProjectStore((s) => s.upsertProject)

  // Bumped to load again after a drop request is raised or decided
  const [version, setVersion] = useState(0)
  // What was loaded, and for which project: a result for another id counts as still loading
  const [loaded, setLoaded] = useState({ id: null, project: null, requests: [], error: '' })

  useEffect(() => {
    let cancelled = false
    Promise.all([getProject(id), listDropRequests({ projectId: id })])
      .then(([project, requests]) => {
        if (cancelled) return
        setLoaded({ id, project, requests, error: '' })
        upsertProject(project)
      })
      .catch((err) => !cancelled && setLoaded({ id, project: null, requests: [], error: err.message }))
    return () => {
      cancelled = true
    }
  }, [id, version, upsertProject])

  const reload = useCallback(() => setVersion((v) => v + 1), [])

  const handleSaved = (saved) => {
    setLoaded((prev) => ({ ...prev, project: saved }))
    upsertProject(saved)
  }

  const current = loaded.id === id ? loaded : null
  const project = current?.project
  const requests = current?.requests ?? []
  const error = current?.error

  const back = (
    <Link to="/projects" className="flex items-center gap-1.5 text-sm font-medium text-seal hover:underline">
      <ArrowLeft size={14} aria-hidden="true" /> Back to Project List
    </Link>
  )

  if (error) {
    return (
      <section className="p-3 sm:p-5 lg:p-6">
        <PageTitle title="Project" actions={back} />
        <Alert type="error">{error}</Alert>
      </section>
    )
  }

  if (!project) {
    return (
      <p className="flex items-center justify-center gap-2 py-16 text-sm text-ink-dim">
        <Loader2 size={16} className="animate-spin" aria-hidden="true" /> Loading project…
      </p>
    )
  }

  const { label, tone } = projectStatus(project)

  return (
    <section className="p-3 sm:p-5 lg:p-6">
      <PageTitle
        title={
          <span className="flex flex-wrap items-center gap-2">
            {project.status === 'Dropped' ? 'View' : 'Edit'} Project {project.projectCode}
            <StatusBadge tone={tone}>{label}</StatusBadge>
          </span>
        }
        subtitle="Central Plan Works"
        actions={back}
      />
      {project.status === 'Dropped' && (
        <Alert type="warning" className="mb-5">
          This project has been dropped and can no longer be edited.
        </Alert>
      )}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <ProjectForm key={project.id} project={project} onSaved={handleSaved} />
        <DropRequestPanel project={project} requests={requests} user={user} onChanged={reload} />
      </div>
    </section>
  )
}
