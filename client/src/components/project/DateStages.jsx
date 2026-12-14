import { useState } from 'react'
import { ArrowRight, Award, ClipboardCheck, FileSearch, Save } from 'lucide-react'
import { Alert } from '../ui'
import { saveSubstages } from '../../api/projects'
import { PLANNING_SUBSTAGES, TENDERING_SUBSTAGES, todayIso } from '../../lib/projectWorkflow'
import { useProjectFiles } from './projectFiles'
import { FilePick, HighlightCard, SectionHeader, SubStageTable, SubmitBar, WbButton, WbField, wbCellInput, wbInput } from './workbenchUi'

// Every applicable sub-stage has its actual end date
const allDone = (rows, value = {}) => rows.every((r) => value[r.key]?.notApplicable || value[r.key]?.actualEnd)

const SUBSTAGE_FIELDS = ['plannedStart', 'plannedEnd', 'actualStart', 'actualEnd', 'notApplicable']

// What the server takes for the given rows
const substagePayload = (rows, value) =>
  Object.fromEntries(
    rows.map((r) => [r.key, Object.fromEntries(SUBSTAGE_FIELDS.map((f) => [f, value[r.key]?.[f] ?? (f === 'notApplicable' ? false : null)]))])
  )

// The date table of a stage: local edits, saved to the server on demand
function useSubstages(rows, { project, records, updateRecords }) {
  const [value, setValue] = useState(records.substages ?? {})
  const apply = ({ substages }) => {
    updateRecords({ substages })
    setValue(substages)
  }
  const save = async () => apply(await saveSubstages(project.id, substagePayload(rows, value)))
  return { value, setValue, save }
}

function useStageStatus() {
  const [status, setStatus] = useState({ type: null, text: '' })
  const [busy, setBusy] = useState(false)
  const run = async (fn, okText) => {
    setBusy(true)
    setStatus({ type: null, text: '' })
    try {
      await fn()
      setStatus({ type: 'success', text: okText })
    } catch (e) {
      setStatus({ type: 'error', text: e.message })
    } finally {
      setBusy(false)
    }
  }
  return { status, busy, run }
}

function StageFooter({ disabled, isCurrent, busy, canAdvance, advanceLabel, advanceHint, onSave, onAdvance }) {
  if (disabled) return null
  return (
    <SubmitBar note={isCurrent && !canAdvance ? advanceHint : null}>
      <WbButton variant="secondary" onClick={onSave} disabled={busy}>
        <Save size={13} aria-hidden="true" /> {busy ? 'Saving…' : 'Save'}
      </WbButton>
      {isCurrent && (
        <WbButton variant="success" onClick={onAdvance} disabled={busy || !canAdvance}>
          {advanceLabel} <ArrowRight size={13} aria-hidden="true" />
        </WbButton>
      )}
    </SubmitBar>
  )
}

// ── Stage 1: Prefeasibility Survey / DPR Preparation ──────────

export function PlanningStage({ disabled, isCurrent, onAdvance, ...props }) {
  const table = useSubstages(PLANNING_SUBSTAGES, props)
  const s = useStageStatus()

  return (
    <div className="space-y-5">
      <SectionHeader icon={FileSearch} title="Prefeasibility Survey / DPR Preparation" subtitle="Planned and actual dates of each sub-stage, with its document" />
      <Alert type={s.status.type ?? 'info'}>{s.status.text}</Alert>
      <SubStageTable rows={PLANNING_SUBSTAGES} value={table.value} onChange={table.setValue} disabled={disabled} />
      <StageFooter
        disabled={disabled}
        isCurrent={isCurrent}
        busy={s.busy}
        canAdvance={allDone(PLANNING_SUBSTAGES, table.value)}
        advanceLabel="Submit & move to Under Tendering"
        advanceHint="Enter the actual end date of every sub-stage to move to tendering."
        onSave={() => s.run(table.save, 'Sub-stage dates saved.')}
        onAdvance={() =>
          s.run(async () => {
            await table.save()
            await onAdvance('Under Tendering')
          }, 'Moved to Under Tendering.')
        }
      />
    </div>
  )
}

// ── Stage 2: Under Tendering / Award of Contract ──────────────

export function TenderingStage({ disabled, isCurrent, onAdvance, ...props }) {
  const { project, saveProject } = props
  const table = useSubstages(TENDERING_SUBSTAGES, props)
  const [awardedCost, setAwardedCost] = useState(project.awardedCost ?? '')
  const [tenderCalls, setTenderCalls] = useState(project.tenderCalls ?? '')
  const s = useStageStatus()
  const canAdvance = allDone(TENDERING_SUBSTAGES, table.value) && Number(awardedCost) > 0

  const save = async () => {
    await table.save()
    await saveProject({ awardedCost, tenderCalls })
  }

  // The Award of Contract row also takes the awarded cost
  const rows = TENDERING_SUBSTAGES.map((r) =>
    r.key === 'award'
      ? {
          ...r,
          extra: () => (
            <label className="mt-2 block text-[11px] font-semibold text-ink-dim">
              Awarded Cost (₹ Cr) <span className="text-red-500">*</span>
              <input
                type="number"
                min="0"
                step="0.01"
                value={awardedCost}
                onChange={(e) => setAwardedCost(e.target.value)}
                disabled={disabled}
                className={`${wbCellInput} mt-1 max-w-[200px]`}
              />
            </label>
          ),
        }
      : r
  )

  return (
    <div className="space-y-5">
      <SectionHeader icon={Award} title="Under Tendering / Award of Contract" subtitle="Tender schedule, award of contract and the awarded cost" />
      <Alert type={s.status.type ?? 'info'}>{s.status.text}</Alert>
      <HighlightCard className="max-w-sm">
        <WbField label="Number of Tender Calls till Date">
          {(id) => <input id={id} type="number" min="0" step="1" value={tenderCalls} onChange={(e) => setTenderCalls(e.target.value)} disabled={disabled} className={wbInput} />}
        </WbField>
      </HighlightCard>
      <SubStageTable rows={rows} value={table.value} onChange={table.setValue} disabled={disabled} />
      <StageFooter
        disabled={disabled}
        isCurrent={isCurrent}
        busy={s.busy}
        canAdvance={canAdvance}
        advanceLabel="Submit & move to Under Implementation"
        advanceHint="Enter the actual end dates and the awarded cost to move to implementation."
        onSave={() => s.run(save, 'Tendering details saved.')}
        onAdvance={() =>
          s.run(async () => {
            await table.save()
            await onAdvance('Under Implementation', { awardedCost, tenderCalls })
          }, 'Moved to Under Implementation.')
        }
      />
    </div>
  )
}

// ── Stage 4: Project Completion ───────────────────────────────

export function CompletionStage({ project, saveProject, disabled, isCurrent, onAdvance }) {
  const { files, upload } = useProjectFiles()
  const [form, setForm] = useState({
    actualCompletionDate: project.actualCompletionDate ?? '',
    closureCost: project.closureCost ?? '',
  })
  const s = useStageStatus()
  const done = project.stage === 'Project Completed'
  const valid = form.actualCompletionDate && Number(form.closureCost) > 0

  return (
    <div className="space-y-5">
      <SectionHeader icon={ClipboardCheck} title="Project Completion" subtitle="Completion certificate, actual completion date and closure cost" />
      <Alert type={s.status.type ?? 'info'}>{s.status.text}</Alert>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="space-y-2 rounded-xl border border-ink/10 bg-ivory p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-dim">Completion Certificate</p>
          <FilePick
            files={files.filter((f) => f.category === 'completion_certificate')}
            disabled={disabled}
            accept=".pdf,.jpg,.jpeg,.png"
            label="Upload certificate"
            onPick={(picked) => upload('completion_certificate', picked)}
          />
        </div>
        <div className="rounded-xl border border-ink/10 bg-ivory p-4">
          <WbField label="Actual Completion Date" required>
            {(id) => (
              <input
                id={id}
                type="date"
                max={todayIso()}
                value={form.actualCompletionDate}
                onChange={(e) => setForm((f) => ({ ...f, actualCompletionDate: e.target.value }))}
                disabled={disabled}
                className={wbInput}
              />
            )}
          </WbField>
        </div>
        <div className="rounded-xl border border-ink/10 bg-ivory p-4">
          <WbField label="Closure Cost (₹ Cr)" required>
            {(id) => (
              <input
                id={id}
                type="number"
                min="0"
                step="0.01"
                value={form.closureCost}
                onChange={(e) => setForm((f) => ({ ...f, closureCost: e.target.value }))}
                disabled={disabled}
                className={wbInput}
              />
            )}
          </WbField>
        </div>
      </div>
      <StageFooter
        disabled={disabled}
        isCurrent={isCurrent && !done}
        busy={s.busy}
        canAdvance={valid}
        advanceLabel="Submit Completion"
        advanceHint="Enter the actual completion date and the closure cost to mark the project completed."
        onSave={() => s.run(() => saveProject(form), 'Completion details saved.')}
        onAdvance={() => s.run(() => onAdvance('Project Completed', { ...form, physicalProgress: 100 }), 'Project marked as completed.')}
      />
    </div>
  )
}
