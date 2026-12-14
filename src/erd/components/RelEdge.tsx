import { BaseEdge, EdgeLabelRenderer, useInternalNode, type Edge, type EdgeProps, type InternalNode } from '@xyflow/react'
import { END_KINDS, endLabel, umlLabel, type End, type Rel } from '../model'
import { selfLoopEnds, straightEnds, type Box, type Pt } from '../geometry'
import { EndGlyph, EndIcon } from '../notation'
import { DRAG_END, useErd } from './context'
import type { EndKey } from '../model'

export type RelEdgeType = Edge<{ rel: Rel; index: number; count: number }, 'rel'>

const box = (n: InternalNode): Box => ({
  x: n.internals.positionAbsolute.x,
  y: n.internals.positionAbsolute.y,
  w: n.measured.width ?? 180,
  h: n.measured.height ?? 40,
})

function EndHandle({ relId, side, p, u, end }: { relId: string; side: 'source' | 'target'; p: Pt; u: Pt; end: End }) {
  const erd = useErd()
  const open = erd.picker?.relId === relId && erd.picker.side === side
  const uml = erd.notation === 'uml'
  const text = umlLabel(end)
  // UML pills sit on the line just clear of the table; crow's-foot targets cover the symbol.
  const w = text.length * 7.5 + 12
  const d = uml ? Math.abs(u.x) * (w / 2) + Math.abs(u.y) * 10 + 8 : 19
  const at = { x: p.x + u.x * d, y: p.y + u.y * d }
  return (
    <div
      className="nodrag nopan pointer-events-auto absolute"
      style={{
        transform: `translate(-50%, -50%) translate(${at.x}px, ${at.y}px)`,
        zIndex: open ? 1000 : 10,
      }}
    >
      <button
        aria-label={`${side === 'source' ? 'First' : 'Second'} end: ${endLabel(end)}. Click to change`}
        title={`${endLabel(end)} · click to change, or drop a symbol here`}
        onClick={(e) => {
          e.stopPropagation()
          erd.setPicker(open ? null : { relId, side })
        }}
        onDragOver={(e) => {
          if (e.dataTransfer.types.includes(DRAG_END)) {
            e.preventDefault()
            e.currentTarget.classList.add('ring-2')
          }
        }}
        onDragLeave={(e) => e.currentTarget.classList.remove('ring-2')}
        onDrop={(e) => {
          e.currentTarget.classList.remove('ring-2')
          const k = e.dataTransfer.getData(DRAG_END) as EndKey
          const kind = END_KINDS.find((x) => x.key === k)
          if (kind) {
            e.preventDefault()
            erd.setEnd(relId, side, kind.end)
          }
        }}
        className={
          uml
            ? `block rounded-full border border-slate-800 bg-white px-1.5 py-px font-mono text-xs font-semibold text-slate-900 ring-sky-400 hover:bg-sky-50 ${open ? 'ring-2' : ''}`
            : `block h-5 w-5 rounded-full ring-sky-400 transition hover:bg-sky-400/20 ${open ? 'bg-sky-400/25 ring-2' : ''}`
        }
      >
        {uml ? text : null}
      </button>
      {open && (
        <div
          role="menu"
          className="absolute top-8 left-1/2 w-52 -translate-x-1/2 rounded-lg border border-slate-200 bg-white p-1 text-sm shadow-lg"
          onClick={(e) => e.stopPropagation()}
        >
          {END_KINDS.map((k) => (
            <button
              key={k.key}
              role="menuitemradio"
              aria-checked={endLabel(end) === k.label}
              onClick={() => {
                erd.setEnd(relId, side, k.end)
                erd.setPicker(null)
              }}
              className={`flex w-full items-center gap-3 rounded-md px-2 py-1.5 text-left hover:bg-slate-100 ${endLabel(end) === k.label ? 'bg-sky-50 font-semibold' : ''}`}
            >
              <EndIcon end={k.end} notation={erd.notation} />
              {k.label}
            </button>
          ))}
          <button
            role="menuitem"
            onClick={() => {
              erd.removeRel(relId)
              erd.setPicker(null)
            }}
            className="mt-1 w-full rounded-md border-t border-slate-100 px-2 py-1.5 text-left text-rose-600 hover:bg-rose-50"
          >
            Delete line
          </button>
        </div>
      )}
    </div>
  )
}

export function RelEdge({ id, source, target, data, selected }: EdgeProps<RelEdgeType>) {
  const a = useInternalNode(source)
  const b = useInternalNode(target)
  const erd = useErd()
  if (!a || !b || !data) return null
  const { rel, index, count } = data
  const ends = source === target ? selfLoopEnds(box(a), index) : straightEnds(box(a), box(b), (index - (count - 1) / 2) * 18)

  return (
    <>
      <BaseEdge id={id} path={ends.path} interactionWidth={18} className={`erd-line ${selected ? 'selected' : ''}`} />
      <EndGlyph p={ends.s} u={ends.su} end={rel.sourceEnd} notation={erd.notation} />
      <EndGlyph p={ends.t} u={ends.tu} end={rel.targetEnd} notation={erd.notation} />
      <EdgeLabelRenderer>
        <EndHandle relId={id} side="source" p={ends.s} u={ends.su} end={rel.sourceEnd} />
        <EndHandle relId={id} side="target" p={ends.t} u={ends.tu} end={rel.targetEnd} />
      </EdgeLabelRenderer>
    </>
  )
}
