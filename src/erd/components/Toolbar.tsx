import { useState, type ReactNode } from 'react'
import { END_KINDS } from '../model'
import { EndIcon, type Notation } from '../notation'
import { DRAG_END } from './context'

interface Props {
  notation: Notation
  onNotation: (n: Notation) => void
  /** Hide the notation toggle (UML-locked levels). */
  locked?: boolean
  onUndo: () => void
  onRedo: () => void
  canUndo: boolean
  canRedo: boolean
  onFit: () => void
  onClear: () => void
  /** Extra controls at the start of the right-hand group (e.g. Check on narrow screens). */
  extra?: ReactNode
}

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)

export function Toolbar({ notation, onNotation, locked, onUndo, onRedo, canUndo, canRedo, onFit, onClear, extra }: Props) {
  const [confirm, setConfirm] = useState(false)
  const btn = 'rounded-md px-2 py-1 text-slate-600 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-30 disabled:hover:bg-transparent'
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-slate-200 bg-white px-3 py-2 text-sm">
      {locked ? (
        <span className="rounded-lg bg-violet-50 px-2.5 py-1 text-xs font-semibold text-violet-800">UML only in this level</span>
      ) : (
        <div className="flex rounded-lg bg-slate-100 p-0.5 text-xs font-medium" role="group" aria-label="Notation">
          {(['crow', 'uml'] as const).map((n) => (
            <button
              key={n}
              aria-pressed={notation === n}
              onClick={() => onNotation(n)}
              className={`rounded-md px-2.5 py-1 ${notation === n ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
            >
              {n === 'crow' ? "Crow's foot" : 'UML'}
            </button>
          ))}
        </div>
      )}

      <div className="flex items-center gap-1" aria-label="Symbols: drag onto a line end">
        {END_KINDS.map((k) => (
          <span
            key={k.key}
            draggable
            onDragStart={(e) => {
              e.dataTransfer.setData(DRAG_END, k.key)
              e.dataTransfer.effectAllowed = 'copy'
            }}
            title={`${k.label} — drag onto a line end`}
            className="cursor-grab rounded-md border border-slate-200 bg-white px-1 hover:border-sky-300 active:cursor-grabbing"
          >
            <EndIcon end={k.end} notation={notation} />
          </span>
        ))}
      </div>

      <div className="ml-auto flex items-center gap-1">
        {extra}
        <button className={btn} onClick={onUndo} disabled={!canUndo} title={isMac ? '⌘Z' : 'Ctrl+Z'}>
          Undo
        </button>
        <button className={btn} onClick={onRedo} disabled={!canRedo} title={isMac ? '⇧⌘Z' : 'Ctrl+Shift+Z'}>
          Redo
        </button>
        <button className={btn} onClick={onFit}>
          Fit
        </button>
        <button
          className={`${btn} ${confirm ? '!bg-rose-50 !text-rose-600' : ''}`}
          onClick={() => {
            if (confirm) {
              onClear()
              setConfirm(false)
            } else setConfirm(true)
          }}
          onBlur={() => setConfirm(false)}
        >
          {confirm ? 'Clear everything?' : 'Start over'}
        </button>
      </div>
    </div>
  )
}
