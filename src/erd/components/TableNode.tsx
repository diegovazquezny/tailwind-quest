import { memo } from 'react'
import { Handle, Position, type NodeProps, type Node } from '@xyflow/react'
import type { Table } from '../model'
import { useErd } from './context'

export type TableNodeType = Node<{ table: Table }, 'table'>

const BADGE = ['', 'PK', 'FK', 'PK FK']
const badgeStyle = [
  'text-slate-300 border-dashed',
  'bg-amber-100 text-amber-800 border-amber-300',
  'bg-sky-100 text-sky-800 border-sky-300',
  'bg-violet-100 text-violet-800 border-violet-300',
]

function TableNodeInner({ id, data, selected }: NodeProps<TableNodeType>) {
  const { table } = data
  const erd = useErd()
  const others = erd.diagram.tables

  return (
    <div
      data-table-id={id}
      data-table-name={table.name}
      className={`group/node relative min-w-44 rounded-lg border bg-white text-sm shadow-sm ${selected ? 'border-sky-500 ring-2 ring-sky-200' : 'border-slate-300'}`}
    >
      {/* Above the corner, clear of the edge handles. Shown on hover, or when selected (touch). */}
      <button
        onClick={() => erd.removeTable(id)}
        aria-label={`Delete table ${table.name}`}
        title="Delete table (or select it and press Delete)"
        className={`nodrag absolute -top-7 right-0 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-xs text-slate-500 shadow-sm hover:border-rose-300 hover:text-rose-600 focus:opacity-100 ${
          selected ? 'opacity-100' : 'pointer-events-none opacity-0 group-hover/node:pointer-events-auto group-hover/node:opacity-100'
        }`}
      >
        ✕ Delete
      </button>
      {/* Drag from any side to start a line. */}
      {[Position.Top, Position.Right, Position.Bottom, Position.Left].map((p) => (
        <Handle key={p} id={p} type="source" position={p} className="erd-handle" />
      ))}
      {/* React Flow only draws lines into a node with a target handle. RelEdge does its own geometry. */}
      <Handle type="target" position={Position.Top} className="!pointer-events-none !opacity-0" isConnectable={false} />

      <div
        className={`flex items-center gap-2 bg-slate-800 px-3 py-1.5 font-semibold text-white ${table.columns.length ? 'rounded-t-[7px]' : 'rounded-[7px]'}`}
      >
        <span className="min-w-0 flex-1">
          {erd.editableNames ? (
            <input
              value={table.name}
              onChange={(e) => erd.renameTable(id, e.target.value)}
              aria-label="Table name"
              className="nodrag w-full min-w-0 bg-transparent outline-none placeholder:text-slate-400"
              placeholder="Table name"
            />
          ) : (
            table.name
          )}
        </span>
      </div>
      {table.columns.length > 0 && (
        <ul className="divide-y divide-slate-100 py-0.5">
          {table.columns.map((c) => {
            const state = (c.pk ? 1 : 0) + (c.fk ? 2 : 0)
            return (
              <li key={c.id} className="group flex items-center gap-2 px-2 py-1">
                <button
                  onClick={() => erd.cycleKey(id, c.id)}
                  title="Click to cycle: none → PK → FK → PK+FK"
                  aria-label={`${c.name} key: ${BADGE[state] || 'none'}`}
                  className={`nodrag w-12 shrink-0 rounded border px-1 py-0.5 text-[10px] font-bold ${badgeStyle[state]}`}
                >
                  {BADGE[state] || 'key'}
                </button>
                {erd.editableNames ? (
                  <input
                    value={c.name}
                    onChange={(e) => erd.renameColumn(id, c.id, e.target.value)}
                    aria-label="Column name"
                    className={`nodrag min-w-0 flex-1 bg-transparent outline-none ${c.pk ? 'font-semibold underline' : ''}`}
                  />
                ) : (
                  <span className={`min-w-0 flex-1 truncate ${c.pk ? 'font-semibold underline' : ''}`}>{c.name}</span>
                )}
                {c.fk && (
                  <select
                    value={c.fk}
                    onChange={(e) => erd.setFk(id, c.id, e.target.value)}
                    aria-label={`${c.name} references`}
                    className="nodrag max-w-24 rounded border border-slate-200 bg-white px-1 text-xs text-sky-800"
                  >
                    {others.map((t) => (
                      <option key={t.id} value={t.id}>
                        → {t.name || 'Untitled'}
                      </option>
                    ))}
                  </select>
                )}
                <button
                  onClick={() => erd.removeColumn(id, c.id)}
                  aria-label={`Remove ${c.name}`}
                  className="nodrag rounded px-1 text-slate-300 opacity-0 group-hover:opacity-100 hover:text-rose-600 focus:opacity-100 pointer-coarse:opacity-100"
                >
                  ✕
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

export const TableNode = memo(TableNodeInner)
