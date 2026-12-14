import { useState } from 'react'
import { Rich } from '../../components/Rich'
import { ModeSwitch } from '../../components/ModeSwitch'
import { ERD_LEVELS, ERD_WORLDS } from '../levels'
import type { ErdLevel } from '../levels/types'
import { erdStars, type ErdProgress } from '../state'

interface Props {
  level: ErdLevel
  progress: ErdProgress
  hints: string[]
  shown: number
  onPick: (id: number) => void
  onHint: () => void
  onOpenInSandbox: () => void
}

export function ErdRail({ level, progress, hints, shown, onPick, onHint, onOpenInSandbox }: Props) {
  const [world, setWorld] = useState(level.world)
  const [lastLevel, setLastLevel] = useState(level.id)
  if (lastLevel !== level.id) {
    setLastLevel(level.id)
    setWorld(level.world)
  }
  const solvedCount = Object.keys(progress.solved).length
  const inWorld = ERD_LEVELS.filter((l) => l.world === world)
  const worldSolved = inWorld.filter((l) => progress.solved[l.id]).length
  const s = progress.solved[level.id]

  return (
    <aside className="flex min-h-0 flex-col border-slate-200 bg-white lg:border-r">
      <div className="flex items-baseline justify-between gap-2 px-5 pt-4">
        <h1 className="font-display text-xl font-bold tracking-tight">Tailwind Quest</h1>
        <span className="text-sm text-slate-500">
          {solvedCount}/{ERD_LEVELS.length}
        </span>
      </div>
      <div className="px-5">
        <ModeSwitch mode="levels" track="erd" />
      </div>
      <div className="mx-5 mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100">
        <div className="h-full rounded-full bg-violet-500 transition-[width]" style={{ width: `${(solvedCount / 50) * 100}%` }} />
      </div>

      <div className="mt-4 flex flex-wrap gap-1 px-5" role="tablist" aria-label="Worlds">
        {ERD_WORLDS.map((w) => {
          const available = ERD_LEVELS.some((l) => l.world === w.n)
          return (
            <button
              key={w.n}
              role="tab"
              aria-selected={w.n === world}
              disabled={!available}
              title={available ? w.name : `${w.name} · coming soon`}
              onClick={() => setWorld(w.n)}
              className={`h-8 min-w-8 rounded-md px-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-sky-500 disabled:text-slate-300 ${
                w.n === world ? 'bg-slate-900 text-white' : 'text-slate-500 hover:bg-slate-100 disabled:hover:bg-transparent'
              }`}
            >
              {w.n}
            </button>
          )
        })}
      </div>
      <p className="px-5 pt-2 text-xs text-slate-500">
        {ERD_WORLDS[world - 1].name} · {worldSolved} of {inWorld.length} solved
      </p>
      <div className="grid max-w-[30rem] grid-cols-10 gap-1.5 px-5 pt-2 pb-4 lg:max-w-80 lg:grid-cols-5">
        {inWorld.map((l) => {
          const done = progress.solved[l.id]
          const cur = l.id === level.id
          return (
            <button
              key={l.id}
              onClick={() => onPick(l.id)}
              title={`${l.id}. ${l.title}${done ? ` · ${'★'.repeat(erdStars(done))}` : ''}`}
              aria-current={cur ? 'step' : undefined}
              className={`aspect-square rounded-md text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 ${
                done ? 'bg-violet-500 text-white hover:bg-violet-600' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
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
          {s && (
            <span className="text-sm text-amber-500" aria-label={`${erdStars(s)} stars`}>
              {'★'.repeat(erdStars(s))}
              <span className="text-slate-300">{'★'.repeat(3 - erdStars(s))}</span>
            </span>
          )}
        </div>
        <h2 className="mt-2 font-display text-lg font-bold tracking-tight">
          {level.id}. {level.title}
        </h2>
        <div className="mt-1 space-y-2 text-[15px] leading-relaxed text-slate-600" data-testid="scenario">
          {level.scenario.split('\n\n').map((p, i) => (
            <p key={i}>
              <Rich text={p} />
            </p>
          ))}
        </div>

        <div className="mt-4 space-y-2">
          {hints.slice(0, shown).map((h, i) => (
            <div
              key={i}
              className={`rounded-lg px-3 py-2 text-sm ${i === hints.length - 1 ? 'bg-amber-50 text-amber-950' : 'bg-sky-50 text-sky-950'}`}
            >
              <span className="font-semibold">{i === hints.length - 1 ? 'Answer · ' : `Hint ${i + 1} · `}</span>
              {h.split('\n').map((line, j) => (
                <span key={j} className={j ? 'mt-1 block font-mono text-xs' : ''}>
                  <Rich text={line} />
                </span>
              ))}
            </div>
          ))}
          {shown < hints.length && (
            <button
              onClick={onHint}
              className="w-full rounded-lg border border-dashed border-slate-300 px-3 py-2 text-left text-sm text-slate-500 hover:border-slate-400 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-sky-500"
            >
              {shown === hints.length - 1 ? 'Show the answer' : `Show hint ${shown + 1} of ${hints.length - 1}`}
              {!s && shown < 2 && <span className="text-slate-400"> · costs a star</span>}
            </button>
          )}
        </div>

        <button
          onClick={onOpenInSandbox}
          title="Copy your diagram for this level into a new sandbox diagram"
          className="mt-5 rounded px-1 text-sm font-medium text-slate-500 hover:text-slate-700"
        >
          Open in sandbox
        </button>
      </div>
    </aside>
  )
}
