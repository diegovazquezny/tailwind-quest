import { useEffect, useMemo, useRef, useState } from 'react'
import { compile } from './lib/compile'
import { useDebounced } from './lib/hooks'
import { useSandbox } from './sandbox/store'
import { PRESETS } from './sandbox/presets'
import { EditorPanel } from './components/EditorPanel'
import { PreviewFrame } from './components/PreviewFrame'
import { ResizableColumns } from './components/ResizableColumns'
import { PreviewToolbar, type PreviewWidth } from './components/PreviewToolbar'
import { ModeSwitch } from './components/ModeSwitch'
import { SidebarIcon } from './components/SidebarIcon'

const PANEL_KEY = 'tq.sandbox.sidebar'
const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)
const SHORTCUT = isMac ? '⌘B' : 'Ctrl+B'

function loadHidden() {
  try {
    return localStorage.getItem(PANEL_KEY) === 'hidden'
  } catch {
    return false
  }
}

const ago = (t: number) => {
  const m = Math.round((Date.now() - t) / 60000)
  if (m < 1) return 'just now'
  if (m < 60) return `${m} min ago`
  const h = Math.round(m / 60)
  return h < 24 ? `${h} h ago` : new Date(t).toLocaleDateString()
}

/** Free play: saved snippets on the left, editor in the middle, one big preview on the right. */
export default function Sandbox() {
  const { items, current, select, add, patch, remove } = useSandbox()
  const [width, setWidth] = useState<PreviewWidth>('fit')
  const [dark, setDark] = useState(false)
  const [runtimeError, setRuntimeError] = useState<string | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)
  const [hidden, setHiddenState] = useState(loadHidden)
  const setHidden = (h: boolean) => {
    setHiddenState(h)
    try {
      localStorage.setItem(PANEL_KEY, h ? 'hidden' : 'shown')
    } catch {
      /* not persisted */
    }
  }

  // Cmd/Ctrl+B toggles the sidebar, as in most editors.
  const hiddenRef = useRef(hidden)
  hiddenRef.current = hidden
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'b') {
        e.preventDefault()
        setHidden(!hiddenRef.current)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const debounced = useDebounced(current.code, 300)
  const compiled = useMemo(() => compile(debounced), [debounced])
  const lastGood = useRef<string | null>(null)
  if (compiled.js !== null) lastGood.current = compiled.js

  const uniqueName = (base: string) => {
    const names = new Set(items.map((i) => i.name))
    if (!names.has(base)) return base
    let n = 2
    while (names.has(`${base} ${n}`)) n++
    return `${base} ${n}`
  }

  return (
    <ResizableColumns storageKey="tq.cols.sandbox" defaults={{ left: 290, right: 600 }} leftCollapsed={hidden}>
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
          <ModeSwitch mode="sandbox" track="tailwind" />
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 pt-4 pb-5">
          <label className="block text-xs font-semibold text-slate-500" htmlFor="sb-name">
            Name
          </label>
          <input
            id="sb-name"
            value={current.name}
            onChange={(e) => patch(current.id, { name: e.target.value })}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-base font-semibold focus:border-sky-500 focus:ring-2 focus:ring-sky-200 focus:outline-none"
          />

          <h2 className="mt-5 text-xs font-semibold text-slate-500">My sandboxes</h2>
          <ul className="mt-2 space-y-1">
            {items.map((i) => (
              <li key={i.id} className="group flex items-center gap-1">
                <button
                  onClick={() => select(i.id)}
                  aria-current={i.id === current.id ? 'true' : undefined}
                  className={`min-w-0 flex-1 rounded-lg px-3 py-2 text-left ${
                    i.id === current.id ? 'bg-sky-50 ring-1 ring-sky-200' : 'hover:bg-slate-50'
                  }`}
                >
                  <span className="block truncate text-sm font-medium">{i.name || 'Untitled'}</span>
                  <span className="block text-xs text-slate-400">{ago(i.updatedAt)}</span>
                </button>
                <button
                  onClick={() => (confirmDelete === i.id ? (remove(i.id), setConfirmDelete(null)) : setConfirmDelete(i.id))}
                  onBlur={() => setConfirmDelete(null)}
                  aria-label={`Delete ${i.name}`}
                  className={`shrink-0 rounded px-2 py-1 text-xs ${
                    confirmDelete === i.id ? 'bg-rose-50 font-semibold text-rose-600' : 'text-slate-400 opacity-0 group-hover:opacity-100 hover:text-rose-600 focus:opacity-100'
                  }`}
                >
                  {confirmDelete === i.id ? 'Delete?' : '✕'}
                </button>
              </li>
            ))}
          </ul>

          <h2 className="mt-6 text-xs font-semibold text-slate-500">Start something new</h2>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {PRESETS.map((p) => (
              <button
                key={p.name}
                onClick={() => add(uniqueName(p.name), p.code)}
                className="rounded-full border border-slate-200 px-3 py-1 text-sm text-slate-700 hover:border-sky-300 hover:bg-sky-50"
              >
                + {p.name}
              </button>
            ))}
          </div>
          <p className="mt-6 text-xs leading-relaxed text-slate-400">
            Sandboxes are saved in this browser. Import <code>useState</code> and friends from <code>react</code>; nothing
            else can be imported.
          </p>
        </div>
      </aside>

      <EditorPanel
        docKey={current.id}
        filename={`${current.name || 'Untitled'}.jsx`}
        value={current.code}
        onChange={(code) => patch(current.id, { code })}
        error={compiled.error ?? runtimeError}
        leading={
          hidden && (
            <button
              onClick={() => setHidden(false)}
              aria-label="Show sidebar"
              title={`Show sidebar (${SHORTCUT})`}
              className="-ml-2 mr-1 flex h-8 w-8 items-center justify-center rounded hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-sky-400"
            >
              <SidebarIcon />
            </button>
          )
        }
      />

      <section className="flex min-h-[640px] flex-col border-slate-200 bg-white lg:min-h-0 lg:border-l" aria-label="Preview">
        <PreviewToolbar width={width} onWidth={setWidth} dark={dark} onDark={setDark} fit />
        <div className="min-h-0 flex-1">
          <PreviewFrame js={compiled.js ?? lastGood.current} width={width} dark={dark} label="Sandbox preview" onError={setRuntimeError} />
        </div>
      </section>
    </ResizableColumns>
  )
}
