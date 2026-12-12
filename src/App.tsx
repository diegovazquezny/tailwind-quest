import { useEffect, useMemo, useRef, useState } from 'react'
import { useDebounced } from './lib/hooks'
import { LEVELS } from './problems'
import { compile } from './lib/compile'
import { grader, type GradeResult } from './grader/grade'
import { useProgress } from './state/progress'
import { addToSandbox } from './sandbox/store'
import { Rail } from './components/Rail'
import { EditorPanel } from './components/EditorPanel'
import { PreviewFrame } from './components/PreviewFrame'
import { Meter } from './components/Meter'
import { ResizableColumns } from './components/ResizableColumns'
import { PreviewToolbar, type PreviewWidth } from './components/PreviewToolbar'

export default function App() {
  const [progress, update] = useProgress()
  const level = LEVELS[progress.current - 1] ?? LEVELS[0]
  const code = progress.code[level.id] ?? level.starter
  const [width, setWidth] = useState<PreviewWidth>(level.viewports?.[0] ?? 480)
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
    <ResizableColumns storageKey="tq.cols.levels" defaults={{ left: 290, right: 520 }}>
      <Rail
        level={level}
        progress={progress}
        onPick={go}
        onHint={() => update((p) => ({ ...p, hints: { ...p.hints, [level.id]: (p.hints[level.id] ?? 0) + 1 } }))}
        onOpenInSandbox={() => {
          addToSandbox(`Level ${level.id}: ${level.title}`, code)
          location.hash = '#sandbox'
        }}
        onReset={() =>
          update((p) => {
            const { [level.id]: _, ...rest } = p.code
            return { ...p, code: rest }
          })
        }
      />

      <EditorPanel
        docKey={level.id}
        filename="App.jsx"
        value={code}
        onChange={setCode}
        error={error}
        actions={
          <>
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
          </>
        }
      />

      <section className="flex min-h-[720px] flex-col border-slate-200 bg-white lg:min-h-0 lg:border-l" aria-label="Previews">
        <PreviewToolbar
          width={width}
          onWidth={setWidth}
          dark={dark}
          onDark={setDark}
          marked={{ widths: level.viewports, dark: level.dark }}
        />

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
    </ResizableColumns>
  )
}

function PaneLabel({ children }: { children: string }) {
  return <div className="bg-white px-4 pt-2 pb-1 text-xs font-semibold text-slate-500">{children}</div>
}
