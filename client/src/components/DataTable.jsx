import { useState, useMemo, useRef, useEffect } from 'react'
import {
  ChevronUp, ChevronDown, ChevronsUpDown,
  ChevronLeft, ChevronRight,
  SlidersHorizontal, Eye, Copy, Download, FileSpreadsheet, FileText,
} from 'lucide-react'
import { COPYRIGHT, PORTAL_NAME } from '../config/portal'
import { cellText } from '../lib/tableText'

// ── Toggle switch (exported for pages) ────────────────────────
export function Toggle({ checked, onChange, label }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal ${
        checked ? 'bg-seal' : 'bg-ink/20'
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${
          checked ? 'translate-x-4' : 'translate-x-0'
        }`}
      />
    </button>
  )
}

// ── Dropdown hook ──────────────────────────────────────────────
function useDropdown() {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])
  return { open, setOpen, ref }
}

// ── Export helpers ─────────────────────────────────────────────
function getExportCols(columns) { return columns.filter((c) => !c.noExport) }

const escapeHtml = (v) => v.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch])

function exportXLSX(title, columns, rows) {
  const cols  = getExportCols(columns)
  const lines = [cols.map((c) => `"${c.label}"`).join(',')]
  rows.forEach((r) => lines.push(cols.map((c) => `"${cellText(c, r).replace(/"/g, '""')}"`).join(',')))
  const blob = new Blob([lines.join('\n')], { type: 'text/csv' })
  const url  = URL.createObjectURL(blob)
  const a    = Object.assign(document.createElement('a'), { href: url, download: `${title}.csv` })
  a.click()
  URL.revokeObjectURL(url)
}

function exportPDF(title, columns, rows) {
  const cols  = getExportCols(columns)
  const th    = cols.map((c) => `<th>${c.label}</th>`).join('')
  const tbody = rows.map((r) => `<tr>${cols.map((c) => `<td>${escapeHtml(cellText(c, r))}</td>`).join('')}</tr>`).join('')
  const html  = `<!DOCTYPE html><html><head><title>${title}</title><style>
    body{font-family:Arial,sans-serif;font-size:11px;margin:20px}
    h2{font-size:14px;margin-bottom:10px;color:#083B5C}
    table{border-collapse:collapse;width:100%}
    th{background:#083B5C;color:#fff;padding:7px 10px;text-align:left;font-size:10px;text-transform:uppercase;letter-spacing:.05em}
    td{padding:6px 10px;border-bottom:1px solid #e5e7eb}
    tr:nth-child(even) td{background:#f0f5f9}
  </style></head><body><p style="font-size:10px;color:#4A6880;margin:0">${PORTAL_NAME}</p><h2>${escapeHtml(title)}</h2><table><thead><tr>${th}</tr></thead><tbody>${tbody}</tbody></table><p style="margin-top:14px;font-size:9px;color:#4A6880;text-align:center">${COPYRIGHT}</p></body></html>`
  const w = window.open('', '_blank', 'width=900,height=700')
  w.document.write(html)
  w.document.close()
  w.focus()
  w.print()
}

function copyToClipboard(columns, rows) {
  const cols   = getExportCols(columns)
  const header = cols.map((c) => c.label).join('\t')
  const body   = rows.map((r) => cols.map((c) => cellText(c, r)).join('\t')).join('\n')
  navigator.clipboard.writeText(`${header}\n${body}`)
}

// ── Sort icon ──────────────────────────────────────────────────
function SortIcon({ colKey, sortKey, sortDir }) {
  if (colKey !== sortKey) return <ChevronsUpDown size={11} strokeWidth={1.6} className="shrink-0 opacity-30" />
  return sortDir === 'asc'
    ? <ChevronUp   size={11} strokeWidth={2} className="shrink-0 text-brass-light" />
    : <ChevronDown size={11} strokeWidth={2} className="shrink-0 text-brass-light" />
}

// ── Toolbar outline button ─────────────────────────────────────
function TBtn({ onClick, children }) {
  return (
    <button
      onClick={onClick}
      className="flex h-8 items-center gap-1.5 rounded border border-ink/12 bg-ivory px-3 text-xs font-medium text-ink-dim transition-colors hover:border-seal/30 hover:bg-seal/5 hover:text-seal"
    >
      {children}
    </button>
  )
}

// ── DataTable ──────────────────────────────────────────────────
export default function DataTable({
  title          = 'Data',
  columns        = [],
  data           = [],
  headerExtras   = null,   // legacy: rendered above toolbar
  filterSlot     = null,   // replaces the Filter button on the left
  toolbarActions = null,   // extra JSX appended after Export on the right
  panel          = null,   // rendered between the toolbar and the table (e.g. a filter panel)
  searchPlaceholder = 'Search…',
  emptyText      = 'No matching records found.',
  onRowUpdate    = null,
}) {
  const [search,     setSearch]     = useState('')
  const [page,       setPage]       = useState(1)
  const [perPage,    setPerPage]    = useState(10)
  const [sortKey,    setSortKey]    = useState(null)
  const [sortDir,    setSortDir]    = useState('asc')
  const [hiddenCols, setHiddenCols] = useState([])
  const [rows,       setRows]       = useState(() => data.map((r, i) => ({ ...r, _idx: i })))

  const exportDD  = useDropdown()
  const visibilDD = useDropdown()

  // Sync rows when data prop changes, and go back to the first page: a new
  // set of rows (another tab, a filter) starts from the top
  const [rowsFor, setRowsFor] = useState(data)
  if (rowsFor !== data) {
    setRowsFor(data)
    setRows(data.map((r, i) => ({ ...r, _idx: i })))
    setPage(1)
  }

  const visibleCols = columns.filter((c) => !hiddenCols.includes(c.key))

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return rows.filter((r) =>
      !q || columns.some((c) => !c.noExport && cellText(c, r).toLowerCase().includes(q))
    )
  }, [rows, search, columns])

  const sorted = useMemo(() => {
    if (!sortKey) return filtered
    return [...filtered].sort((a, b) => {
      const av = a[sortKey] ?? '', bv = b[sortKey] ?? ''
      const cmp = typeof av === 'number' ? av - bv : String(av).localeCompare(String(bv))
      return sortDir === 'asc' ? cmp : -cmp
    })
  }, [filtered, sortKey, sortDir])

  const totalPages = Math.max(1, Math.ceil(sorted.length / perPage))
  const safePage   = Math.min(page, totalPages)
  const pageRows   = sorted.slice((safePage - 1) * perPage, safePage * perPage)
  const from       = sorted.length === 0 ? 0 : (safePage - 1) * perPage + 1
  const to         = Math.min(safePage * perPage, sorted.length)

  const handleSort = (key) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    else { setSortKey(key); setSortDir('asc') }
  }

  const updateRow = (updatedRow) => {
    setRows((prev) => prev.map((r) => r._idx === updatedRow._idx ? updatedRow : r))
    onRowUpdate?.(updatedRow)
  }

  const pageNums = (() => {
    const nums = []
    const start = Math.max(1, safePage - 2)
    const end   = Math.min(totalPages, start + 4)
    for (let i = start; i <= end; i++) nums.push(i)
    return nums
  })()

  return (
    <div className="flex flex-col gap-3">
      {/* Extra filters / actions injected by parent */}
      {headerExtras && <div>{headerExtras}</div>}

      {/* ── Toolbar ── */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* Left: Filter button or custom slot */}
        {filterSlot ?? (
          <TBtn>
            <SlidersHorizontal size={13} strokeWidth={1.8} />
            Filter
            <ChevronDown size={11} strokeWidth={1.8} className="opacity-50" />
          </TBtn>
        )}

        {/* Right cluster — wraps on small screens */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Search */}
          <div className="relative flex items-center">
            <svg className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-ink-faint" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
            <input
              type="search"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1) }}
              placeholder={searchPlaceholder}
              aria-label="Search table"
              className="h-8 rounded border border-ink/12 bg-ivory pl-7 pr-3 text-xs text-ink placeholder-ink-faint focus:outline-none focus:ring-1 focus:ring-seal"
            />
          </div>

          {/* ROWS selector */}
          <div className="flex h-8 items-center gap-1 rounded border border-ink/12 bg-ivory px-2.5">
            <span className="text-xs font-medium text-ink-faint">ROWS:</span>
            <select
              value={perPage}
              onChange={(e) => { setPerPage(Number(e.target.value)); setPage(1) }}
              className="bg-transparent text-xs font-semibold text-ink focus:outline-none cursor-pointer"
            >
              {[10, 25, 50, 100].map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>

          {/* TOTAL badge */}
          <div className="flex h-8 items-center gap-1 rounded border border-ink/12 bg-ivory px-3">
            <span className="text-xs font-medium text-ink-faint">TOTAL:</span>
            <span className="text-xs font-bold text-ink">{sorted.length}</span>
          </div>

          {/* Visibility dropdown */}
          <div className="relative" ref={visibilDD.ref}>
            <TBtn onClick={() => visibilDD.setOpen((v) => !v)}>
              <Eye size={13} strokeWidth={1.8} />
              Visibility
              <ChevronDown size={11} strokeWidth={1.8} className="opacity-50" />
            </TBtn>
            {visibilDD.open && (
              <div className="absolute right-0 top-full z-20 mt-1 min-w-[180px] rounded-md border border-ink/10 bg-ivory shadow-lg">
                <div className="border-b border-ink/8 px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-ink-faint">
                  Toggle Columns
                </div>
                <div className="max-h-60 overflow-y-auto py-1">
                  {columns.map((c) => (
                    <label key={c.key} className="flex cursor-pointer items-center gap-2.5 px-3 py-2 text-xs text-ink-dim hover:bg-slate/50 hover:text-ink">
                      <input
                        type="checkbox"
                        checked={!hiddenCols.includes(c.key)}
                        onChange={() =>
                          setHiddenCols((h) =>
                            h.includes(c.key) ? h.filter((k) => k !== c.key) : [...h, c.key]
                          )
                        }
                        className="accent-seal"
                      />
                      {c.label}
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Copy */}
          <TBtn onClick={() => copyToClipboard(columns, sorted)}>
            <Copy size={13} strokeWidth={1.8} />
            Copy
          </TBtn>

          {/* Export dropdown */}
          <div className="relative" ref={exportDD.ref}>
            <button
              onClick={() => exportDD.setOpen((v) => !v)}
              className="flex h-8 items-center gap-1.5 rounded border border-transparent px-3 text-xs font-semibold text-cream transition-opacity hover:opacity-90"
              style={{ background: 'linear-gradient(90deg, var(--color-brown) 0%, var(--color-brown-deep) 100%)' }}
            >
              <Download size={13} strokeWidth={1.8} />
              Export
              <ChevronDown size={11} strokeWidth={1.8} className="opacity-70" />
            </button>
            {exportDD.open && (
              <div className="absolute right-0 top-full z-20 mt-1 min-w-[160px] rounded-md border border-ink/10 bg-ivory shadow-lg py-1">
                <button
                  onClick={() => { exportXLSX(title, columns, sorted); exportDD.setOpen(false) }}
                  className="flex w-full items-center gap-2.5 px-4 py-2.5 text-xs text-ink-dim hover:bg-slate/50 hover:text-ink"
                >
                  <FileSpreadsheet size={14} strokeWidth={1.8} className="text-green-600" />
                  Excel (.xlsx)
                </button>
                <button
                  onClick={() => { exportPDF(title, columns, sorted); exportDD.setOpen(false) }}
                  className="flex w-full items-center gap-2.5 px-4 py-2.5 text-xs text-ink-dim hover:bg-slate/50 hover:text-ink"
                >
                  <FileText size={14} strokeWidth={1.8} className="text-red-500" />
                  Export PDF
                </button>
              </div>
            )}
          </div>

          {/* Extra toolbar actions (e.g. Add User) */}
          {toolbarActions}
        </div>
      </div>

      {panel}

      {/* ── Table ── */}
      <div className="overflow-x-auto rounded-lg border border-ink/10">
        <table className="w-full min-w-[600px] border-collapse text-sm">
          <thead>
            <tr
              className="text-left text-xs font-semibold uppercase tracking-wider text-cream"
              style={{ background: 'linear-gradient(90deg, var(--color-brown) 0%, var(--color-brown-deep) 100%)' }}
            >
              {visibleCols.map((col, ci) => (
                <th
                  key={col.key}
                  style={col.width ? { width: col.width } : {}}
                  className={`relative px-4 py-3 font-semibold ${col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : ''} ${col.sortable ? 'cursor-pointer select-none' : ''} ${
                    ci > 0 ? 'before:absolute before:left-0 before:top-1/4 before:h-1/2 before:w-px before:bg-cream/25' : ''
                  }`}
                  onClick={() => col.sortable && handleSort(col.key)}
                >
                  <span className={`flex items-center gap-1.5 ${col.align === 'right' ? 'justify-end' : col.align === 'center' ? 'justify-center' : ''}`}>
                    {col.label}
                    {col.sortable && <SortIcon colKey={col.key} sortKey={sortKey} sortDir={sortDir} />}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/8">
            {pageRows.length === 0 ? (
              <tr>
                <td colSpan={visibleCols.length} className="px-4 py-12 text-center text-sm text-ink-faint">
                  {emptyText}
                </td>
              </tr>
            ) : (
              pageRows.map((row, ri) => (
                <tr
                  key={row._idx}
                  className={`transition-colors hover:bg-seal/5 ${ri % 2 === 1 ? 'bg-slate/30' : 'bg-ivory'}`}
                >
                  {visibleCols.map((col) => (
                    <td key={col.key} className={`px-4 py-3 text-sm text-ink-dim ${col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : ''}`}>
                      {col.render ? col.render(row, updateRow) : (row[col.key] ?? '')}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* ── Footer ── */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-0.5 text-xs text-ink-dim">
        <span>
          {sorted.length === 0
            ? 'No entries'
            : `Showing ${from}–${to} of ${sorted.length}${search ? ` (filtered from ${rows.length})` : ''}`}
        </span>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={safePage === 1}
            className="flex h-7 items-center gap-1 rounded border border-ink/12 px-2.5 text-xs transition-colors hover:bg-seal/5 hover:text-seal disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft size={12} strokeWidth={2} />
            Previous
          </button>

          {pageNums.map((n) => (
            <button
              key={n}
              onClick={() => setPage(n)}
              className={`flex h-7 min-w-[28px] items-center justify-center rounded border px-2 text-xs font-medium transition-colors ${
                n === safePage
                  ? 'border-transparent text-cream'
                  : 'border-ink/12 hover:bg-seal/5 hover:text-seal'
              }`}
              style={n === safePage
                ? { background: 'linear-gradient(90deg, var(--color-brown) 0%, var(--color-brown-deep) 100%)' }
                : {}}
            >
              {n}
            </button>
          ))}

          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={safePage === totalPages}
            className="flex h-7 items-center gap-1 rounded border border-ink/12 px-2.5 text-xs transition-colors hover:bg-seal/5 hover:text-seal disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
            <ChevronRight size={12} strokeWidth={2} />
          </button>
        </div>
      </div>
    </div>
  )
}
