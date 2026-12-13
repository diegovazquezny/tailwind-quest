import { DRAG_NAME } from './context'

interface Props {
  tables: string[]
  columns: string[]
  /** Table names already on the canvas: their chips are used up. */
  used: Set<string>
  onTap: (kind: 'table' | 'column', name: string) => void
}

function Chip({ kind, name, used, onTap }: { kind: 'table' | 'column'; name: string; used: boolean; onTap: () => void }) {
  return (
    <button
      draggable={!used}
      disabled={used}
      onDragStart={(e) => {
        e.dataTransfer.setData(DRAG_NAME, JSON.stringify({ kind, name }))
        e.dataTransfer.effectAllowed = 'copy'
      }}
      onClick={onTap}
      title={
        used ? 'Already on the canvas' : kind === 'table' ? 'Drag onto the canvas, or tap to add' : 'Drag onto a table, or select a table and tap'
      }
      className={`rounded-md border px-2 py-0.5 text-sm ${
        used
          ? 'cursor-default border-slate-100 text-slate-300 line-through'
          : kind === 'table'
            ? 'cursor-grab border-slate-700 bg-slate-800 font-semibold text-white hover:bg-slate-700'
            : 'cursor-grab border-slate-300 bg-white font-mono text-[13px] text-slate-700 hover:border-sky-400'
      }`}
    >
      {name}
    </button>
  )
}

/** Names from the story to drag onto the canvas: tables onto empty space, columns onto a table. */
export function PartsTray({ tables, columns, used, onTap }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-slate-200 bg-slate-50 px-3 py-2" aria-label="Parts tray">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-xs font-semibold text-slate-500">Tables</span>
        {tables.map((t) => (
          <Chip key={t} kind="table" name={t} used={used.has(t)} onTap={() => onTap('table', t)} />
        ))}
      </div>
      {columns.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-semibold text-slate-500">Columns</span>
          {columns.map((c) => (
            <Chip key={c} kind="column" name={c} used={false} onTap={() => onTap('column', c)} />
          ))}
        </div>
      )}
    </div>
  )
}
