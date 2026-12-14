import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ModeSwitch } from '../components/ModeSwitch'
import { ResizableColumns } from '../components/ResizableColumns'
import { SidebarIcon } from '../components/SidebarIcon'
import { useDebounced } from '../lib/hooks'
import { useHistory } from './history'
import { EMPTY } from './model'
import type { Notation } from './notation'
import { ops } from './ops'
import { ERD_PRESETS, useErdSandbox, type SavedDiagram } from './sandboxStore'
import { toSql } from './sql'
import { ErdCanvas, type CanvasApi } from './components/ErdCanvas'
import { Toolbar } from './components/Toolbar'

const PANEL_KEY = 'tq.erd.sandbox.sidebar'
const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)
const SHORTCUT = isMac ? '⌘B' : 'Ctrl+B'

const ago = (t: number) => {
  const m = Math.round((Date.now() - t) / 60000)
  if (m < 1) return 'just now'
  if (m < 60) return `${m} min ago`
  const h = Math.round(m / 60)
  return h < 24 ? `${h} h ago` : new Date(t).toLocaleDateString()
}

function useSidebar() {
  const [hidden, setHiddenState] = useState(() => {
    try {
      return localStorage.getItem(PANEL_KEY) === 'hidden'
    } catch {
      return false
    }
  })
  const setHidden = useCallback((h: boolean) => {
    setHiddenState(h)
    try {
      localStorage.setItem(PANEL_KEY, h ? 'hidden' : 'shown')
    } catch {
      /* not persisted */
    }
  }, [])
  const ref = useRef(hidden)
  ref.current = hidden
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'b') {
        e.preventDefault()
        setHidden(!ref.current)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [setHidden])
  return [hidden, setHidden] as const
}

/** Free-form diagrams: saved list on the left, canvas in the middle, SQL on the right. */
export default function ErdSandbox() {
  const sb = useErdSandbox()
  const [hidden, setHidden] = useSidebar()
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)
  const { items, current } = sb

  const uniqueName = (base: string) => {
    const names = new Set(items.map((i) => i.name))
    if (!names.has(base)) return base
    let n = 2
    while (names.has(`${base} ${n}`)) n++
    return `${base} ${n}`
  }

  const sidebar = (
    <aside className="flex min-h-0 flex-col border-slate-200 bg-white lg:border-r">
      <div className="px-5 pt-4">
        <div className="flex items-center justify-between gap-2">
          <h1 className="font-display text-xl font-bold tracking-tight">Tailwind Quest</h1>
          <button
            onClick={() => setHidden(true)}
            aria-label="Hide sidebar"
            title={`Hide sidebar (${SHORTCUT})`}
            className="-mr-2 flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-sky-500"
          >
            <SidebarIcon />
          </button>
        </div>
        <ModeSwitch mode="sandbox" track="erd" />
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-5 pt-4 pb-5">
        <label className="block text-xs font-semibold text-slate-500" htmlFor="erd-sb-name">
          Name
        </label>
        <input
          id="erd-sb-name"
          value={current.name}
          onChange={(e) => sb.patch(current.id, { name: e.target.value })}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-base font-semibold focus:border-sky-500 focus:ring-2 focus:ring-sky-200 focus:outline-none"
        />

        <h2 className="mt-5 text-xs font-semibold text-slate-500">My diagrams</h2>
        <ul className="mt-2 space-y-1">
          {items.map((i) => (
            <li key={i.id} className="group flex items-center gap-1">
              <button
                onClick={() => sb.select(i.id)}
                aria-current={i.id === current.id ? 'true' : undefined}
                className={`min-w-0 flex-1 rounded-lg px-3 py-2 text-left ${i.id === current.id ? 'bg-violet-50 ring-1 ring-violet-200' : 'hover:bg-slate-50'}`}
              >
                <span className="block truncate text-sm font-medium">{i.name || 'Untitled'}</span>
                <span className="block text-xs text-slate-400">
                  {i.diagram.tables.length} table{i.diagram.tables.length === 1 ? '' : 's'} · {ago(i.updatedAt)}
                </span>
              </button>
              <button
                onClick={() => (confirmDelete === i.id ? (sb.remove(i.id), setConfirmDelete(null)) : setConfirmDelete(i.id))}
                onBlur={() => setConfirmDelete(null)}
                aria-label={`Delete ${i.name}`}
                className={`shrink-0 rounded px-2 py-1 text-xs ${
                  confirmDelete === i.id
                    ? 'bg-rose-50 font-semibold text-rose-600'
                    : 'text-slate-400 opacity-0 group-hover:opacity-100 hover:text-rose-600 focus:opacity-100 pointer-coarse:opacity-100'
                }`}
              >
                {confirmDelete === i.id ? 'Delete?' : '✕'}
              </button>
            </li>
          ))}
        </ul>

        <h2 className="mt-6 text-xs font-semibold text-slate-500">Start something new</h2>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {ERD_PRESETS.map((p) => (
            <button
              key={p.name}
              onClick={() => sb.add(uniqueName(p.name === 'Blank' ? 'Untitled diagram' : p.name), p.diagram())}
              className="rounded-full border border-slate-200 px-3 py-1 text-sm text-slate-700 hover:border-violet-300 hover:bg-violet-50"
            >
              + {p.name}
            </button>
          ))}
          <button
            onClick={() => sb.add(uniqueName(`${current.name} copy`), current.diagram)}
            className="rounded-full border border-slate-200 px-3 py-1 text-sm text-slate-700 hover:border-violet-300 hover:bg-violet-50"
          >
            Duplicate this one
          </button>
        </div>
      </div>
    </aside>
  )

  return (
    <div className="h-dvh">
      {/* A fresh workspace (and undo history) per diagram. */}
      <Workspace
        key={current.id}
        item={current}
        sidebar={sidebar}
        notation={sb.notation}
        onNotation={sb.setNotation}
        onSave={sb.patch}
        hidden={hidden}
        onShow={() => setHidden(false)}
      />
    </div>
  )
}

interface WorkspaceProps {
  item: SavedDiagram
  sidebar: ReactNode
  notation: Notation
  onNotation: (n: Notation) => void
  onSave: (id: string, p: { diagram: SavedDiagram['diagram'] }) => void
  hidden: boolean
  onShow: () => void
}

function Workspace({ item, sidebar, notation, onNotation, onSave, hidden, onShow }: WorkspaceProps) {
  const history = useHistory(() => item.diagram)
  const { diagram } = history
  const api = useRef<CanvasApi | null>(null)
  const [copied, setCopied] = useState(false)

  const saved = useDebounced(diagram, 400)
  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    onSave(item.id, { diagram: saved })
  }, [saved, item.id, onSave])

  const { sql, notes } = useMemo(() => toSql(diagram), [diagram])

  const addTable = () => {
    const c = api.current?.center() ?? { x: 0, y: 0 }
    history.update((d) => ops.addTable(d, '', c.x - 90 + (d.tables.length % 4) * 24, c.y - 20 + (d.tables.length % 4) * 24))
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(sql)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      /* clipboard blocked: the text is still selectable */
    }
  }

  const onReady = useCallback((a: CanvasApi) => {
    api.current = a
  }, [])

  return (
    <ResizableColumns storageKey="tq.cols.erd-sandbox" defaults={{ left: 270, right: 380 }} leftCollapsed={hidden}>
      {sidebar}
      <main className="flex h-[80vh] min-h-0 min-w-0 flex-col bg-slate-50 lg:h-auto">
        <Toolbar
          notation={notation}
          onNotation={onNotation}
          onUndo={history.undo}
          onRedo={history.redo}
          canUndo={history.canUndo}
          canRedo={history.canRedo}
          onFit={() => api.current?.fit()}
          onClear={() => history.update(() => EMPTY)}
          extra={
            <>
              {hidden && (
                <button
                  onClick={onShow}
                  aria-label="Show sidebar"
                  title={`Show sidebar (${SHORTCUT})`}
                  className="mr-1 rounded-md p-1 text-slate-500 hover:bg-slate-100"
                >
                  <SidebarIcon />
                </button>
              )}
              <button onClick={addTable} className="mr-1 rounded-md bg-slate-900 px-3 py-1 font-semibold text-white hover:bg-slate-700">
                + Table
              </button>
            </>
          }
        />
        <div className="relative min-h-0 flex-1" data-testid="erd-canvas">
          <ErdCanvas
            diagram={diagram}
            update={history.update}
            checkpoint={history.checkpoint}
            undo={history.undo}
            redo={history.redo}
            notation={notation}
            editableNames
            onReady={onReady}
          />
          {diagram.tables.length === 0 && (
            <p className="pointer-events-none absolute inset-x-0 top-1/3 text-center text-sm text-slate-400">Press “+ Table” to start drawing.</p>
          )}
        </div>
      </main>

      <aside className="flex min-h-0 flex-col border-slate-200 bg-white lg:border-l" aria-label="SQL">
        <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-4 py-2.5">
          <h2 className="text-sm font-semibold text-slate-700">SQL</h2>
          <button
            onClick={copy}
            disabled={!sql}
            className="rounded-md bg-slate-900 px-3 py-1 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-30"
          >
            {copied ? 'Copied!' : 'Copy SQL'}
          </button>
        </div>
        {notes.length > 0 && (
          <ul className="space-y-1 border-b border-amber-100 bg-amber-50 px-4 py-2 text-xs text-amber-900" aria-label="SQL notes">
            {notes.map((n, i) => (
              <li key={i}>{n}</li>
            ))}
          </ul>
        )}
        <pre className="min-h-48 flex-1 overflow-auto p-4 font-mono text-xs leading-relaxed text-slate-800" data-testid="sql">
          {sql || '-- Tables you draw show up here as CREATE TABLE statements.'}
        </pre>
        <p className="border-t border-slate-100 px-4 py-2 text-[11px] text-slate-400">
          Generic SQL. Types are guessed from column names (keys INTEGER, price NUMERIC, …_at TIMESTAMP). NOT NULL comes from required line ends.
        </p>
      </aside>
    </ResizableColumns>
  )
}
