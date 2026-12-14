import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ResizableColumns } from '../components/ResizableColumns'
import { useDebounced } from '../lib/hooks'
import { answerText, gradeErd, type ErdGrade } from './grade'
import { useHistory } from './history'
import { ERD_LEVELS } from './levels'
import type { ErdLevel } from './levels/types'
import { EMPTY, type Diagram } from './model'
import type { Notation } from './notation'
import { ops } from './ops'
import { buildDiagram } from './spec'
import { useErdProgress, type ErdProgress } from './state'
import { addToErdSandbox } from './sandboxStore'
import { CheckPanel } from './components/CheckPanel'
import { ErdCanvas, type CanvasApi, type DroppedName } from './components/ErdCanvas'
import { ErdRail } from './components/ErdRail'
import { PartsTray } from './components/PartsTray'
import { Toolbar } from './components/Toolbar'

const startOf = (level: ErdLevel): Diagram => (level.start ? buildDiagram(level.start) : EMPTY)

export default function ErdLevels() {
  const [progress, update] = useErdProgress()
  const level = ERD_LEVELS.find((l) => l.id === progress.current) ?? ERD_LEVELS[0]
  // A fresh workspace (and undo history) per level.
  return <Workspace key={level.id} level={level} progress={progress} update={update} />
}

function Workspace({ level, progress, update }: { level: ErdLevel; progress: ErdProgress; update: ReturnType<typeof useErdProgress>[1] }) {
  const history = useHistory(() => progress.diagrams[level.id] ?? startOf(level))
  const { diagram } = history
  const notation: Notation = level.uml ? 'uml' : progress.notation
  const [result, setResult] = useState<{
    grade: ErdGrade
    diagram: Diagram
  } | null>(null)
  const [note, setNote] = useState<string | null>(null)
  const api = useRef<CanvasApi | null>(null)
  const selected = useRef<string[]>([])
  const panel = useRef<HTMLDivElement>(null)

  const hints = useMemo(() => [...level.hints, answerText(level.solution).join('\n')], [level])
  const shown = progress.hints[level.id] ?? 0
  const checks = progress.checks[level.id] ?? 0

  // Save work in progress.
  const saved = useDebounced(diagram, 400)
  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    update((p) => ({ ...p, diagrams: { ...p.diagrams, [level.id]: saved } }))
  }, [saved, level.id, update])

  useEffect(() => {
    if (!note) return
    const t = setTimeout(() => setNote(null), 3000)
    return () => clearTimeout(t)
  }, [note])

  const addName = useCallback(
    (n: DroppedName, at: { x: number; y: number } | null, tableId: string | null) => {
      if (n.kind === 'table') {
        if (diagram.tables.some((t) => t.name === n.name)) return setNote(`${n.name} is already on the canvas.`)
        const c = api.current?.center() ?? { x: 0, y: 0 }
        history.update((d) => {
          if (d.tables.some((t) => t.name === n.name)) return d
          // Tapped chips fill a grid around the middle of the view.
          const k = d.tables.length
          const p = at ?? {
            x: c.x - 310 + (k % 3) * 230,
            y: c.y - 60 + Math.floor(k / 3) * 150,
          }
          return ops.addTable(d, n.name, p.x, p.y)
        })
        return
      }
      const target = tableId ?? (selected.current.length === 1 ? selected.current[0] : null)
      if (!target) return setNote('Drop the column onto a table, or select one table first.')
      const t = diagram.tables.find((x) => x.id === target)
      if (t?.columns.some((c) => c.name === n.name)) return setNote(`${t.name} already has ${n.name}.`)
      history.update((d) => ops.addColumn(d, target, n.name))
    },
    [diagram, history],
  )

  const check = () => {
    const grade = gradeErd(diagram, [level.solution, ...(level.accept ?? [])])
    setResult({ grade, diagram })
    update((p) => {
      const already = p.solved[level.id]
      const n = (p.checks[level.id] ?? 0) + (already ? 0 : 1)
      return {
        ...p,
        checks: { ...p.checks, [level.id]: n },
        solved:
          grade.pass && !already
            ? {
                ...p.solved,
                [level.id]: {
                  solvedAt: Date.now(),
                  checks: n,
                  hints: p.hints[level.id] ?? 0,
                },
              }
            : p.solved,
      }
    })
  }

  const usedTables = useMemo(() => new Set(diagram.tables.map((t) => t.name)), [diagram.tables])
  const next = ERD_LEVELS.find((l) => l.id > level.id)
  const setNotation = (n: Notation) => update((p) => ({ ...p, notation: n }))
  const onSelection = useCallback((ids: string[]) => {
    selected.current = ids
  }, [])
  const onReady = useCallback((a: CanvasApi) => {
    api.current = a
  }, [])

  return (
    <div className="flex h-dvh flex-col">
      <p className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-900 md:hidden">
        Diagrams need room: a tablet or computer works best.
      </p>
      <div className="min-h-0 flex-1 overflow-y-auto lg:overflow-hidden">
        <ResizableColumns storageKey="tq.cols.erd" defaults={{ left: 300, right: 300 }}>
          <ErdRail
            level={level}
            progress={progress}
            hints={hints}
            shown={shown}
            onPick={(id) => update((p) => ({ ...p, current: id }))}
            onOpenInSandbox={() => {
              addToErdSandbox(`${level.id}. ${level.title}`, diagram)
              location.hash = '#erd-sandbox'
            }}
            onHint={() =>
              update((p) => ({
                ...p,
                hints: { ...p.hints, [level.id]: shown + 1 },
              }))
            }
          />
          <main className="flex h-[80vh] min-h-0 min-w-0 flex-col bg-slate-50 lg:h-auto">
            <Toolbar
              notation={notation}
              onNotation={setNotation}
              locked={level.uml}
              onUndo={history.undo}
              onRedo={history.redo}
              canUndo={history.canUndo}
              canRedo={history.canRedo}
              onFit={() => api.current?.fit()}
              onClear={() => history.update(() => startOf(level))}
              extra={
                <button
                  onClick={() => {
                    check()
                    requestAnimationFrame(() =>
                      panel.current?.scrollIntoView({
                        behavior: 'smooth',
                        block: 'nearest',
                      }),
                    )
                  }}
                  className="mr-1 rounded-md bg-slate-900 px-3 py-1 font-semibold text-white lg:hidden"
                >
                  Check
                </button>
              }
            />
            <PartsTray
              tables={level.tray.tables}
              columns={level.tray.columns ?? []}
              used={usedTables}
              onTap={(kind, name) => addName({ kind, name }, null, null)}
            />
            <div className="relative min-h-0 flex-1" data-testid="erd-canvas">
              <ErdCanvas
                diagram={diagram}
                update={history.update}
                checkpoint={history.checkpoint}
                undo={history.undo}
                redo={history.redo}
                notation={notation}
                onDropName={addName}
                onReady={onReady}
                onSelectionChange={onSelection}
              />
              {diagram.tables.length === 0 && (
                <p className="pointer-events-none absolute inset-x-0 top-1/3 text-center text-sm text-slate-400">
                  Drag a table name from the tray onto the canvas.
                </p>
              )}
              {note && (
                <p role="status" className="absolute top-3 left-1/2 -translate-x-1/2 rounded-lg bg-slate-900 px-3 py-1.5 text-sm text-white shadow">
                  {note}
                </p>
              )}
            </div>
          </main>
          <div ref={panel} className="flex min-h-0 flex-col">
            <CheckPanel
              result={result?.grade ?? null}
              stale={!!result && result.diagram !== diagram}
              checks={checks}
              notation={notation}
              hasNext={!!next}
              onCheck={check}
              onNext={() => next && update((p) => ({ ...p, current: next.id }))}
            />
          </div>
        </ResizableColumns>
      </div>
    </div>
  )
}
