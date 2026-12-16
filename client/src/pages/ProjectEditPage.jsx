import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Loader2 } from 'lucide-react'
import { deleteProjectFile, downloadProjectFile, getProject, getProjectRecords, listDropRequests, updateProject, uploadProjectFile } from '../api/projects'
import { useAuthStore } from '../stores/useAuthStore'
import { useProjectStore } from '../stores/useProjectStore'
import { Alert, PageTitle, StatusBadge } from '../components/ui'
import DropRequestPanel from '../components/DropRequestPanel'
import StageWorkbench from '../components/project/StageWorkbench'
import DetailsStage from '../components/project/DetailsStage'
import ImplementationStage from '../components/project/ImplementationStage'
import { CompletionStage, PlanningStage, TenderingStage } from '../components/project/DateStages'
import { ProjectFilesContext } from '../components/project/projectFiles'
import { currentStageKey, projectStageOf } from '../lib/projectWorkflow'
import { useMasters } from '../stores/useMasterStore'
import { projectStatus } from '../lib/projectStatus'

// Saves a blob as a download under the given name
function saveBlob(blob, name) {
  const url = URL.createObjectURL(blob)
  const a = Object.assign(document.createElement('a'), { href: url, download: name })
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

function Workbench({ project, initialRecords, requests, user, onSaved, onRequestsChanged }) {
  const { stages } = useMasters()
  const currentKey = currentStageKey(project, stages)
  const [activeKey, setActiveKey] = useState(currentKey)
  const [records, setRecords] = useState(initialRecords)
  // Merges changes into the records: an object, or a function of the current records
  const updateRecords = useCallback(
    (changes) => setRecords((r) => ({ ...r, ...(typeof changes === 'function' ? changes(r) : changes) })),
    []
  )
  const disabled = project.status === 'Dropped'
  const projectId = project.id

  const fileActions = useMemo(
    () => ({
      files: records.files,
      // Uploads one by one, so each file that made it is listed even if a later one fails
      upload: async (category, fileList, extra = {}) => {
        for (const file of fileList) {
          const saved = await uploadProjectFile(projectId, file, { category, ...extra })
          updateRecords((r) => ({ files: [...r.files, saved] }))
        }
      },
      remove: async (file) => {
        if (!window.confirm(`Remove "${file.originalName}"? This cannot be undone.`)) return
        await deleteProjectFile(projectId, file.id)
        updateRecords((r) => ({ files: r.files.filter((f) => f.id !== file.id) }))
      },
      open: async (file) => saveBlob(await downloadProjectFile(projectId, file.id), file.originalName),
      blob: (file) => downloadProjectFile(projectId, file.id),
    }),
    [records.files, projectId, updateRecords]
  )

  const saveProject = async (changes) => onSaved(await updateProject(project.id, changes))

  // Moves the project to the stage with this key and opens it
  const advance = async (stageKey, extra = {}) => {
    const saved = await updateProject(project.id, { stage: projectStageOf(stages, stageKey), ...extra })
    onSaved(saved)
    setActiveKey(currentStageKey(saved, stages))
  }

  const { label, tone } = projectStatus(project)
  const common = { project, records, updateRecords, saveProject, onSaved, disabled, onAdvance: advance }

  return (
    <ProjectFilesContext.Provider value={fileActions}>
    <StageWorkbench project={project} statusBadge={<StatusBadge tone={tone}>{label}</StatusBadge>} currentKey={currentKey} activeKey={activeKey} onOpen={setActiveKey}>
      {disabled && (
        <Alert type="warning" className="mb-5">
          This project has been dropped and can no longer be edited.
        </Alert>
      )}
      {activeKey === 'details' && (
        <DetailsStage
          {...common}
          footer={<DropRequestPanel project={project} requests={requests} user={user} onChanged={onRequestsChanged} />}
        />
      )}
      {activeKey === 'planning' && <PlanningStage {...common} isCurrent={currentKey === 'planning'} />}
      {activeKey === 'tendering' && <TenderingStage {...common} isCurrent={currentKey === 'tendering'} />}
      {activeKey === 'implementation' && <ImplementationStage {...common} />}
      {activeKey === 'completion' && <CompletionStage {...common} isCurrent={currentKey === 'implementation'} />}
    </StageWorkbench>
    </ProjectFilesContext.Provider>
  )
}

export default function ProjectEditPage() {
  const { id } = useParams()
  const user = useAuthStore((s) => s.user)
  const masters = useMasters()
  const upsertProject = useProjectStore((s) => s.upsertProject)

  // Bumped to load again after a drop request is raised or decided
  const [version, setVersion] = useState(0)
  // What was loaded, and for which project: a result for another id counts as still loading
  const [loaded, setLoaded] = useState({ id: null, project: null, records: null, requests: [], error: '' })

  useEffect(() => {
    let cancelled = false
    Promise.all([getProject(id), getProjectRecords(id), listDropRequests({ projectId: id })])
      .then(([project, records, requests]) => {
        if (cancelled) return
        setLoaded({ id, project, records, requests, error: '' })
        upsertProject(project)
      })
      .catch((err) => !cancelled && setLoaded({ id, project: null, records: null, requests: [], error: err.message }))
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
  const error = current?.error || (masters.error && `Could not load the choice lists: ${masters.error}`)

  if (error) {
    return (
      <section className="p-3 sm:p-5 lg:p-6">
        <PageTitle
          title="Project"
          actions={
            <Link to="/projects" className="flex items-center gap-1.5 text-sm font-medium text-seal hover:underline">
              <ArrowLeft size={14} aria-hidden="true" /> Back to Project List
            </Link>
          }
        />
        <Alert type="error">{error}</Alert>
      </section>
    )
  }

  // The stages and sub-stages come from the master lists
  if (!project || !masters.ready) {
    return (
      <p className="flex items-center justify-center gap-2 py-16 text-sm text-ink-dim">
        <Loader2 size={16} className="animate-spin" aria-hidden="true" /> Loading project…
      </p>
    )
  }

  return (
    <section className="p-3 sm:p-5 lg:p-6">
      <Workbench key={project.id} project={project} initialRecords={current.records} requests={current.requests} user={user} onSaved={handleSaved} onRequestsChanged={reload} />
    </section>
  )
}
