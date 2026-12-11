import { useEffect, useMemo, useRef, useState } from 'react'
import { LEVELS } from './problems'
import { compile } from './lib/compile'
import { grader, type GradeResult } from './grader/grade'
import { useProgress } from './state/progress'
import { Rail } from './components/Rail'
import { CodeEditor } from './components/CodeEditor'
import { PreviewFrame } from './components/PreviewFrame'
import { Meter } from './components/Meter'

const WIDTHS = [
  { w: 375, label: 'Phone' },
  { w: 480, label: 'Small' },
  { w: 768, label: 'Tablet' },
  { w: 1024, label: 'Desktop' },
]

function useDebounced<T>(value: T, ms: number) {
  const [v, setV] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms)
    return () => clearTimeout(t)
  }, [value, ms])
  return v
}

export default function App() {
  const [progress, update] = useProgress()
  const level = LEVELS[progress.current - 1] ?? LEVELS[0]
  const code = progress.code[level.id] ?? level.starter
  const [width, setWidth] = useState(level.viewports?.[0] ?? 480)
  const [dark, setDark] = useState(false)
  const [runtimeError, setRuntimeError] = useState<string | null>(null)
  const [result, setResult] = useState<GradeResult | null>(null)
  const [checking, setChecking] = useState(false)

  // Reset view settings when the level changes.
  const [shownLevel, setShownLevel] = useState(level.id)
  if (shownLevel !== level.id) {
    setShownLevel(level.id)
    setWidth(level.viewports?.[0] ?? 480)
    setDark(false)
    setResult(null)
    setRuntimeError(null)
  }

  const targetJs = useMemo(() => compile(level.solution).js, [level])
  const debounced = useDebounced(code, 300)
  const compiled = useMemo(() => compile(debounced), [debounced])
  // Keep showing the last good render while the code doesn't compile.
  const lastGood = useRef<string | null>(null)
  if (compiled.js !== null) lastGood.current = compiled.js
  const userJs = compiled.js ?? lastGood.current

  // Grade whenever the (debounced) code settles.
  useEffect(() => {
    if (debounced !== code) return // still typing, or the level just switched
    let live = true
    setChecking(true)
    grader.grade(level, debounced).then((r) => {
      if (!live) return
      setResult(r)
      setChecking(false)
      if (r.pass) {
        update((p) =>
          p.solved[level.id] ? p : { ...p, solved: { ...p.solved, [level.id]: { solvedAt: Date.now(), hintsUsed: p.hints[level.id] ?? 0 } } },
        )
      }
    })
    return () => {
      live = false
    }
  }, [level, debounced, code, update])

  const go = (id: number) => update((p) => ({ ...p, current: Math.min(50, Math.max(1, id)) }))
  const setCode = (v: string) => update((p) => ({ ...p, code: { ...p.code, [level.id]: v } }))
  const error = compiled.error ?? runtimeError

  return (
    <div className="grid min-h-full lg:h-full lg:grid-cols-[290px_minmax(0,1fr)_minmax(380px,0.85fr)]">
      <Rail
        level={level}
        progress={progress}
        onPick={go}
        onHint={() => update((p) => ({ ...p, hints: { ...p.hints, [level.id]: (p.hints[level.id] ?? 0) + 1 } }))}
        onReset={() =>
          update((p) => {
            const { [level.id]: _, ...rest } = p.code
            return { ...p, code: rest }
          })
        }
      />

      <section className="flex h-[60vh] min-h-0 flex-col bg-[#282c34] lg:h-auto" aria-label="Editor">
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-2 text-sm text-slate-400">
          <span className="font-mono text-slate-300">App.jsx</span>
          <span className="ml-auto flex gap-1">
            <button
              onClick={() => go(level.id - 1)}
              disabled={level.id === 1}
              className="rounded px-2 py-1 hover:bg-white/10 hover:text-white disabled:opacity-30"
              aria-label="Previous level"
            >
              ‹ Prev
            </button>
            <button
              onClick={() => go(level.id + 1)}
              disabled={level.id === 50}
              className="rounded px-2 py-1 hover:bg-white/10 hover:text-white disabled:opacity-30"
              aria-label="Next level"
            >
              Next ›
            </button>
          </span>
        </div>
        <div className="min-h-0 flex-1">
          <CodeEditor key={level.id} value={code} onChange={setCode} />
        </div>
        {error && (
          <pre className="max-h-28 overflow-auto border-t border-rose-400/30 bg-rose-950/60 px-4 py-2 font-mono text-xs whitespace-pre-wrap text-rose-200">
            {error}
          </pre>
        )}
      </section>

      <section className="flex min-h-[720px] flex-col border-slate-200 bg-white lg:min-h-0 lg:border-l" aria-label="Previews">
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 px-3 py-2">
          <div className="flex rounded-lg bg-slate-100 p-0.5 text-xs font-medium" role="group" aria-label="Preview width">
            {WIDTHS.map((o) => (
              <button
                key={o.w}
                onClick={() => setWidth(o.w)}
                aria-pressed={width === o.w}
                title={`${o.w}px`}
                className={`rounded-md px-2.5 py-1 ${width === o.w ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
              >
                {o.label}
                {level.viewports?.includes(o.w) && <span className="ml-1 text-sky-600">•</span>}
              </button>
            ))}
          </div>
          <button
            onClick={() => setDark((d) => !d)}
            aria-pressed={dark}
            className={`ml-auto rounded-lg px-2.5 py-1 text-xs font-medium ${dark ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:text-slate-900'} ${level.dark ? 'ring-2 ring-sky-400' : ''}`}
          >
            {dark ? '☾ Dark' : '☀ Light'}
          </button>
        </div>

        <PaneLabel>Target</PaneLabel>
        <div className="min-h-0 flex-1">
          <PreviewFrame js={targetJs} width={width} dark={dark} label="Target preview" />
        </div>
        <Meter result={result} checking={checking} onNext={level.id < 50 ? () => go(level.id + 1) : null} />
        <PaneLabel>Yours</PaneLabel>
        <div className="min-h-0 flex-1">
          <PreviewFrame js={userJs} width={width} dark={dark} label="Your preview" onError={setRuntimeError} />
        </div>
      </section>
    </div>
  )
}

function PaneLabel({ children }: { children: string }) {
  return <div className="bg-white px-4 pt-2 pb-1 text-xs font-semibold text-slate-500">{children}</div>
}
