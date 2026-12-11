import { useState } from 'react'
import type { GradeResult } from '../grader/grade'
import type { Diff } from '../grader/compare'

interface Props {
  result: GradeResult | null
  checking: boolean
  onNext: (() => void) | null
}

/** Readable property names for the "what's off" list. */
const nice = (prop: string) =>
  prop
    .replace(/^(margin|padding|border)-(top|right|bottom|left)(-.*)?$/, '$1$3')
    .replace(/^border-(top|bottom)-(left|right)-radius$/, 'border-radius')
    .replace(/^position [xy]$/, 'position')

function summarise(diffs: Diff[]) {
  const map = new Map<string, Set<string>>()
  for (const d of diffs) {
    const key = d.path
    if (!map.has(key)) map.set(key, new Set())
    map.get(key)!.add(nice(d.prop))
  }
  const rows = [...map.entries()].map(([path, props]) => ({ path, props: [...props] }))
  // A wrong padding moves and resizes everything around it; list the causes, not the knock-on effects.
  const knockOn = new Set(['position', 'width', 'height'])
  const causes = rows.filter((r) => r.props.some((p) => !knockOn.has(p)))
  return causes.length ? causes : rows
}

export function Meter({ result, checking, onNext }: Props) {
  const [open, setOpen] = useState(false)
  const pass = result?.pass
  const pct = result?.match ?? 0
  const rows = result && !result.pass && !result.blocker ? summarise(result.diffs) : []

  return (
    <div className={`border-y px-4 py-3 ${pass ? 'border-lime-300 bg-lime-50' : 'border-slate-200 bg-white'}`}>
      <div className="flex items-center gap-3">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200" role="meter" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Match">
          <div
            className={`h-full rounded-full transition-[width] duration-500 ${pass ? 'bg-lime-500' : pct > 80 ? 'bg-sky-500' : 'bg-amber-400'}`}
            style={{ width: `${pct}%` }}
          />
        </div>
        <span className={`w-14 text-right font-display text-lg font-bold tabular-nums ${pass ? 'text-lime-700' : 'text-slate-700'}`}>
          {result ? `${Math.floor(pct)}%` : '–'}
        </span>
      </div>

      <div className="mt-2 flex min-h-8 flex-wrap items-center gap-x-3 gap-y-1 text-sm">
        {pass ? (
          <>
            <span className="font-semibold text-lime-800">Level cleared!</span>
            {onNext && (
              <button
                onClick={onNext}
                className="ml-auto rounded-lg bg-slate-900 px-4 py-1.5 font-semibold text-white hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500"
              >
                Next level →
              </button>
            )}
          </>
        ) : result?.blocker ? (
          <span className="text-rose-700">{result.blocker}</span>
        ) : rows.length ? (
          <>
            <span className="text-slate-600">
              {rows.length} element{rows.length > 1 ? 's' : ''} still differ{rows.length > 1 ? '' : 's'}
            </span>
            <button onClick={() => setOpen((o) => !o)} className="font-medium text-sky-700 hover:underline" aria-expanded={open}>
              {open ? 'Hide' : "What's off?"}
            </button>
          </>
        ) : (
          <span className="text-slate-500">{checking ? 'Checking…' : 'Start typing to compare'}</span>
        )}
        {checking && result && <span className="ml-auto text-xs text-slate-400">checking…</span>}
      </div>

      {open && rows.length > 0 && !pass && (
        <ul className="mt-2 max-h-32 space-y-1 overflow-y-auto text-[13px]">
          {rows.slice(0, 8).map((r) => (
            <li key={r.path} className="flex gap-2">
              <code className="shrink-0 font-mono text-slate-800">&lt;{r.path.split(' > ').pop()?.replace(/:nth\((\d+)\)/, ' #$1')}&gt;</code>
              <span className="text-slate-500">{r.props.slice(0, 4).join(', ')}{r.props.length > 4 ? '…' : ''}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
