import { useState } from 'react'
import { LEVELS, WORLDS, type Level } from '../problems'
import { stars, type Progress } from '../state/progress'
import { Rich } from './Rich'
import { ModeSwitch } from './ModeSwitch'

interface Props {
  level: Level
  progress: Progress
  onPick: (id: number) => void
  onHint: () => void
  onReset: () => void
  onOpenInSandbox: () => void
}

export function Rail({ level, progress, onPick, onHint, onReset, onOpenInSandbox }: Props) {
  const [world, setWorld] = useState(level.world)
  const [confirmReset, setConfirmReset] = useState(false)
  const shown = progress.hints[level.id] ?? 0
  const solvedCount = Object.keys(progress.solved).length
  const inWorld = LEVELS.filter((l) => l.world === world)
  const worldSolved = inWorld.filter((l) => progress.solved[l.id]).length

  // Follow the current level into its world when it changes.
  const [lastLevel, setLastLevel] = useState(level.id)
  if (lastLevel !== level.id) {
    setLastLevel(level.id)
    setWorld(level.world)
    setConfirmReset(false)
  }

  return (
    <aside className="flex min-h-0 flex-col border-slate-200 bg-white lg:border-r">
      <div className="flex items-baseline justify-between gap-2 px-5 pt-4">
        <h1 className="font-display text-xl font-bold tracking-tight">Tailwind Quest</h1>
        <span className="text-sm text-slate-500">{solvedCount}/50</span>
      </div>
      <div className="px-5">
        <ModeSwitch mode="levels" track="tailwind" />
      </div>
      <div className="mx-5 mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100">
        <div className="h-full rounded-full bg-sky-500 transition-[width]" style={{ width: `${solvedCount * 2}%` }} />
      </div>

      <div className="mt-4 flex flex-wrap gap-1 px-5" role="tablist" aria-label="Worlds">
        {WORLDS.map((w) => (
          <button
            key={w.n}
            role="tab"
            aria-selected={w.n === world}
            title={w.name}
            onClick={() => setWorld(w.n)}
            className={`h-8 min-w-8 rounded-md px-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-sky-500 ${
              w.n === world ? 'bg-slate-900 text-white' : 'text-slate-500 hover:bg-slate-100'
            }`}
          >
            {w.n}
          </button>
        ))}
      </div>
      <p className="px-5 pt-2 text-xs text-slate-500">
        {WORLDS[world - 1].name} · {worldSolved} of 10 solved
      </p>
      <div className="grid max-w-[30rem] grid-cols-10 gap-1.5 px-5 pt-2 pb-4 lg:max-w-80 lg:grid-cols-5">
        {inWorld.map((l) => {
          const s = progress.solved[l.id]
          const cur = l.id === level.id
          return (
            <button
              key={l.id}
              onClick={() => onPick(l.id)}
              title={`${l.id}. ${l.title}${s ? ` · ${'★'.repeat(stars(s))}` : ''}`}
              aria-current={cur ? 'step' : undefined}
              className={`relative aspect-square rounded-md text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 ${
                s ? 'bg-sky-500 text-white hover:bg-sky-600' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              } ${cur ? 'ring-2 ring-slate-900 ring-offset-2' : ''}`}
            >
              {l.id}
            </button>
          )
        })}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto border-t border-slate-200 px-5 py-4">
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">{level.concept}</span>
          {progress.solved[level.id] && (
            <span className="text-sm text-amber-500" aria-label={`${stars(progress.solved[level.id])} stars`}>
              {'★'.repeat(stars(progress.solved[level.id]))}
              <span className="text-slate-300">{'★'.repeat(3 - stars(progress.solved[level.id]))}</span>
            </span>
          )}
        </div>
        <h2 className="mt-2 font-display text-lg font-bold tracking-tight">
          {level.id}. {level.title}
        </h2>
        <p className="mt-1 text-[15px] leading-relaxed text-slate-600">
          <Rich text={level.description} />
        </p>

        <div className="mt-4 space-y-2">
          {level.hints.slice(0, shown).map((h, i) => (
            <div key={i} className="rounded-lg bg-sky-50 px-3 py-2 text-sm text-sky-950">
              <span className="font-semibold">Hint {i + 1} · </span>
              <Rich text={h} />
            </div>
          ))}
          {shown < level.hints.length && (
            <button
              onClick={onHint}
              className="w-full rounded-lg border border-dashed border-slate-300 px-3 py-2 text-left text-sm text-slate-500 hover:border-slate-400 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-sky-500"
            >
              Show hint {shown + 1} of {level.hints.length}
              {!progress.solved[level.id] && shown === 0 && <span className="text-slate-400"> · costs a star</span>}
            </button>
          )}
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
          <a href={level.docs} target="_blank" rel="noreferrer" className="font-medium text-sky-700 underline-offset-2 hover:underline">
            Tailwind docs ↗
          </a>
          <button onClick={onOpenInSandbox} className="rounded px-1 font-medium text-slate-500 hover:text-slate-700" title="Copy your code for this level into a new sandbox">
            Open in sandbox
          </button>
          <button
            onClick={() => {
              if (confirmReset) {
                onReset()
                setConfirmReset(false)
              } else setConfirmReset(true)
            }}
            onBlur={() => setConfirmReset(false)}
            className={`rounded px-1 font-medium ${confirmReset ? 'text-rose-600' : 'text-slate-500 hover:text-slate-700'}`}
          >
            {confirmReset ? 'Click again to reset code' : 'Reset code'}
          </button>
        </div>
      </div>
    </aside>
  )
}
