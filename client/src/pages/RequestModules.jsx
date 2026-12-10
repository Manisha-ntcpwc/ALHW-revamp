import { useState, useMemo } from 'react'
import { moduleGroups as initialGroups } from '../data/moduleData'
import { Toggle } from '../components/DataTable'
import { Save, ChevronDown, ChevronsDownUp, ChevronsUpDown, ShieldCheck, ShieldOff } from 'lucide-react'

const INITIAL_GROUPS = [
  { group: 'Dashboard', items: [{ key: 'dashboard-main', label: 'Dashboard (Main)', enabled: true }] },
  ...initialGroups,
]

export default function RequestModules() {
  const [groups,    setGroups]    = useState(INITIAL_GROUPS)
  const [collapsed, setCollapsed] = useState({})

  // ── Computed ───────────────────────────────────────────────
  const allCollapsed = useMemo(
    () => groups.every((g) => collapsed[g.group]),
    [groups, collapsed]
  )

  const totalEnabled = useMemo(
    () => groups.reduce((sum, g) => sum + g.items.filter((i) => i.enabled).length, 0),
    [groups]
  )
  const totalItems = useMemo(
    () => groups.reduce((sum, g) => sum + g.items.length, 0),
    [groups]
  )

  // ── Actions ────────────────────────────────────────────────
  const toggleCollapse = (groupName) =>
    setCollapsed((prev) => ({ ...prev, [groupName]: !prev[groupName] }))

  const collapseAll = () => {
    const next = {}
    groups.forEach((g) => { next[g.group] = true })
    setCollapsed(next)
  }

  const expandAll = () => setCollapsed({})

  const grantAll = () =>
    setGroups((prev) => prev.map((g) => ({ ...g, items: g.items.map((i) => ({ ...i, enabled: true })) })))

  const revokeAll = () =>
    setGroups((prev) => prev.map((g) => ({ ...g, items: g.items.map((i) => ({ ...i, enabled: false })) })))

  const toggleItem = (groupIdx, itemKey) =>
    setGroups((prev) =>
      prev.map((g, gi) =>
        gi !== groupIdx
          ? g
          : { ...g, items: g.items.map((item) => item.key === itemKey ? { ...item, enabled: !item.enabled } : item) }
      )
    )

  const handleSave = () => alert('Module permissions saved.')

  // ── Render ─────────────────────────────────────────────────
  return (
    <section className="p-3 sm:p-5 lg:p-6">
      {/* Page header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-ink">Module Management</h2>
          <p className="text-sm text-ink-dim">Configure which modules are accessible to users</p>
        </div>

        {/* Action bar */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Collapse / Expand All */}
          <button
            onClick={allCollapsed ? expandAll : collapseAll}
            className="flex h-8 items-center gap-1.5 rounded border border-ink/12 bg-ivory px-3 text-xs font-medium text-ink-dim transition-colors hover:border-seal/30 hover:bg-seal/5 hover:text-seal"
          >
            {allCollapsed
              ? <><ChevronsUpDown size={13} strokeWidth={1.8} /> Expand All</>
              : <><ChevronsDownUp size={13} strokeWidth={1.8} /> Collapse All</>}
          </button>

          {/* Grant All */}
          <button
            onClick={grantAll}
            className="flex h-8 items-center gap-1.5 rounded border border-sea/30 bg-sea/8 px-3 text-xs font-semibold text-sea transition-colors hover:bg-sea/15"
          >
            <ShieldCheck size={13} strokeWidth={1.8} />
            Grant All
          </button>

          {/* Revoke All */}
          <button
            onClick={revokeAll}
            className="flex h-8 items-center gap-1.5 rounded border border-red-400/30 bg-red-50 px-3 text-xs font-semibold text-red-500 transition-colors hover:bg-red-100"
          >
            <ShieldOff size={13} strokeWidth={1.8} />
            Revoke All
          </button>

          {/* Save */}
          <button
            onClick={handleSave}
            className="flex h-8 items-center gap-1.5 rounded border border-transparent px-4 text-xs font-semibold text-cream transition-opacity hover:opacity-90"
            style={{ background: 'linear-gradient(90deg, var(--color-brown) 0%, var(--color-brown-deep) 100%)' }}
          >
            <Save size={13} strokeWidth={1.8} />
            Save Permissions
          </button>
        </div>
      </div>

      {/* Summary strip */}
      <div className="mb-3 flex items-center gap-2 text-xs text-ink-dim">
        <span className="font-medium text-ink">{totalEnabled}</span> of
        <span className="font-medium text-ink">{totalItems}</span> permissions enabled across
        <span className="font-medium text-ink">{groups.length}</span> modules
      </div>

      {/* Single combined card */}
      <div className="overflow-hidden rounded-xl border border-ink/10 bg-ivory shadow-sm">
        {groups.map((group, gi) => {
          const isOpen       = !collapsed[group.group]
          const enabledCount = group.items.filter((i) => i.enabled).length
          const isLast       = gi === groups.length - 1

          return (
            <div key={group.group} className={!isLast ? 'border-b border-ink/10' : ''}>
              {/* Group header */}
              <button
                onClick={() => toggleCollapse(group.group)}
                className="flex w-full items-center justify-between px-5 py-3.5 text-left text-cream transition-opacity hover:opacity-90"
                style={{ background: 'linear-gradient(90deg, var(--color-brown) 0%, var(--color-brown-deep) 100%)' }}
              >
                <div className="flex items-center gap-3">
                  <ChevronDown
                    size={15}
                    strokeWidth={2}
                    className={`shrink-0 text-cream/70 transition-transform duration-200 ${isOpen ? '' : '-rotate-90'}`}
                  />
                  <span className="text-sm font-semibold text-cream">{group.group}</span>
                </div>
                <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                  enabledCount > 0 ? 'bg-sea/25 text-sea' : 'bg-cream/10 text-cream/50'
                }`}>
                  {enabledCount}/{group.items.length} enabled
                </span>
              </button>

              {/* Collapsible body */}
              {isOpen && (
                <div className="divide-y divide-ink/8 bg-white/40">
                  {group.items.map((item) => (
                    <div key={item.key} className="flex items-center justify-between px-10 py-3">
                      <span className={`text-sm ${item.enabled ? 'text-ink' : 'text-ink-faint'}`}>
                        {item.label}
                      </span>
                      <div className="flex items-center gap-3">
                        <span className={`min-w-[52px] text-right text-xs font-medium ${item.enabled ? 'text-sea' : 'text-ink-faint'}`}>
                          {item.enabled ? 'Enabled' : 'Disabled'}
                        </span>
                        <Toggle
                          checked={item.enabled}
                          onChange={() => toggleItem(gi, item.key)}
                          label={`Toggle ${item.label}`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}
