import { END_KINDS } from '../model'
import type { ErdGrade } from '../grade'
import { EndIcon, type Notation } from '../notation'

interface Props {
  result: ErdGrade | null
  /** The diagram changed since the last check. */
  stale: boolean
  checks: number
  notation: Notation
  hasNext: boolean
  onCheck: () => void
  onNext: () => void
}

export function CheckPanel({ result, stale, checks, notation, hasNext, onCheck, onNext }: Props) {
  const passed = result?.pass && !stale
  return (
    <aside className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto border-slate-200 bg-white p-5 lg:border-l" aria-label="Check">
      <div>
        <button
          onClick={passed && hasNext ? onNext : onCheck}
          className={`w-full rounded-lg px-4 py-2.5 font-semibold text-white shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 ${
            passed ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-slate-900 hover:bg-slate-700'
          }`}
        >
          {passed ? (hasNext ? 'Next level →' : 'All done!') : 'Check'}
        </button>
        <p className="mt-1.5 text-center text-xs text-slate-400">
          {checks === 0 ? 'Solve it in two checks or fewer for 3 stars' : `${checks} check${checks > 1 ? 's' : ''} so far`}
        </p>
      </div>

      {result && (
        <div role="status" className={stale ? 'opacity-50' : ''}>
          {result.pass ? (
            <div className="rounded-lg bg-emerald-50 px-3 py-2.5 text-emerald-900">
              <p className="font-semibold">Cleared!</p>
              <p className="text-sm">Your model matches the story.</p>
            </div>
          ) : (
            <>
              <div className="flex items-baseline justify-between">
                <p className="font-semibold text-slate-800">Not yet</p>
                <span className="font-mono text-sm text-slate-500">{result.score}%</span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-amber-400" style={{ width: `${result.score}%` }} />
              </div>
              <ul className="mt-3 space-y-1.5 text-sm text-slate-700">
                {result.issues.map((i, n) => (
                  <li key={n} className="flex gap-2">
                    <span className="text-amber-500">•</span>
                    {i}
                  </li>
                ))}
              </ul>
            </>
          )}
          {stale && <p className="mt-2 text-xs text-slate-400">Changed since this check.</p>}
        </div>
      )}

      <div className="mt-auto rounded-lg border border-slate-200 p-3">
        <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">Reading the ends</p>
        <p className="mt-1 text-xs text-slate-500">The symbol next to a table says how many of that table go with one row on the other side.</p>
        <ul className="mt-2 space-y-1 text-sm">
          {END_KINDS.map((k) => (
            <li key={k.key} className="flex items-center gap-2">
              <EndIcon end={k.end} notation={notation} />
              {k.label}
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-slate-500">Drag from a table's edge to another table to draw a line. Click an end to change it.</p>
      </div>
    </aside>
  )
}
