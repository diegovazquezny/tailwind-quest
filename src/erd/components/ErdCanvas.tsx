import { useCallback, useEffect, useMemo, useRef, useState, type DragEvent } from 'react'
import {
  Background,
  Controls,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type EdgeChange,
  type FinalConnectionState,
  type NodeChange,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import type { Diagram } from '../model'
import { ops } from '../ops'
import type { Notation } from '../notation'
import { DRAG_NAME, ErdContext, type ErdCtx, type Picker } from './context'
import { TableNode, type TableNodeType } from './TableNode'
import { RelEdge, type RelEdgeType } from './RelEdge'

const nodeTypes = { table: TableNode }
const edgeTypes = { rel: RelEdge }

export interface DroppedName {
  kind: 'table' | 'column'
  name: string
}

interface Props {
  diagram: Diagram
  update: (fn: (d: Diagram) => Diagram, commit?: boolean) => void
  checkpoint: () => void
  undo: () => void
  redo: () => void
  notation: Notation
  editableNames?: boolean
  /** A tray name was dropped: on a table (tableId) or on empty canvas (at flow position). */
  onDropName?: (n: DroppedName, at: { x: number; y: number }, tableId: string | null) => void
  /** Exposes canvas helpers to the toolbar and tray (center for tap-to-add, fit view). */
  onReady?: (api: CanvasApi) => void
  /** Selected table ids, for tap-to-add columns. */
  onSelectionChange?: (tableIds: string[]) => void
}

export interface CanvasApi {
  center: () => { x: number; y: number }
  fit: () => void
}

function Canvas({ diagram, update, checkpoint, undo, redo, notation, editableNames = false, onDropName, onReady, onSelectionChange }: Props) {
  const rf = useReactFlow()
  const wrap = useRef<HTMLDivElement>(null)
  // Fit only a canvas that opens with tables on it; otherwise React Flow would re-centre when the first one is added.
  const [fitOnOpen] = useState(() => diagram.tables.length > 0)
  const [measured, setMeasured] = useState<Record<string, { width: number; height: number }>>({})
  const [selNodes, setSelNodes] = useState<Set<string>>(new Set())
  const [selEdges, setSelEdges] = useState<Set<string>>(new Set())
  const [picker, setPicker] = useState<Picker | null>(null)

  useEffect(() => {
    onReady?.({
      center: () => {
        const r = wrap.current!.getBoundingClientRect()
        return rf.screenToFlowPosition({
          x: r.left + r.width / 2,
          y: r.top + r.height / 3,
        })
      },
      fit: () => rf.fitView({ padding: 0.2, duration: 200 }),
    })
  }, [rf, onReady])

  useEffect(() => {
    onSelectionChange?.([...selNodes])
  }, [selNodes, onSelectionChange])

  const nodes: TableNodeType[] = useMemo(
    () =>
      diagram.tables.map((t) => ({
        id: t.id,
        type: 'table' as const,
        position: { x: t.x, y: t.y },
        data: { table: t },
        selected: selNodes.has(t.id),
        measured: measured[t.id],
      })),
    [diagram.tables, selNodes, measured],
  )

  const edges: RelEdgeType[] = useMemo(() => {
    const pairKey = (a: string, b: string) => [a, b].sort().join('|')
    const groups = new Map<string, string[]>()
    for (const r of diagram.rels) {
      const k = pairKey(r.source, r.target)
      groups.set(k, [...(groups.get(k) ?? []), r.id])
    }
    return diagram.rels.map((r) => {
      const g = groups.get(pairKey(r.source, r.target))!
      return {
        id: r.id,
        type: 'rel' as const,
        source: r.source,
        target: r.target,
        sourceHandle: null,
        targetHandle: null,
        data: { rel: r, index: g.indexOf(r.id), count: g.length },
        selected: selEdges.has(r.id),
      }
    })
  }, [diagram.rels, selEdges])

  const onNodesChange = useCallback(
    (changes: NodeChange<TableNodeType>[]) => {
      const removed = new Set<string>()
      for (const c of changes) {
        if (c.type === 'dimensions' && c.dimensions) {
          const dims = c.dimensions
          setMeasured((m) => ({ ...m, [c.id]: dims }))
        } else if (c.type === 'position' && c.position) {
          const p = c.position
          update((d) => ops.moveTable(d, c.id, p.x, p.y), false)
        } else if (c.type === 'select') {
          setSelNodes((s) => {
            const n = new Set(s)
            if (c.selected) n.add(c.id)
            else n.delete(c.id)
            return n
          })
        } else if (c.type === 'remove') removed.add(c.id)
      }
      if (removed.size) update((d) => ops.removeTables(d, removed))
    },
    [update],
  )

  const onEdgesChange = useCallback(
    (changes: EdgeChange<RelEdgeType>[]) => {
      const removed = new Set<string>()
      for (const c of changes) {
        if (c.type === 'select') {
          setSelEdges((s) => {
            const n = new Set(s)
            if (c.selected) n.add(c.id)
            else n.delete(c.id)
            return n
          })
        } else if (c.type === 'remove') removed.add(c.id)
      }
      if (removed.size) update((d) => ops.removeRels(d, removed))
    },
    [update],
  )

  // Every handle is a start point; a line is made when the drag is released over a table
  // (the same one gives a self-reference, if the pointer left it first).
  const dragStart = useRef<{ x: number; y: number } | null>(null)
  const pointOf = (e: MouseEvent | TouchEvent) => ('changedTouches' in e ? e.changedTouches[0] : e)
  const onConnectStart = useCallback((e: MouseEvent | TouchEvent) => {
    const p = pointOf(e)
    dragStart.current = { x: p.clientX, y: p.clientY }
  }, [])
  const onConnectEnd = useCallback(
    (e: MouseEvent | TouchEvent, state: FinalConnectionState) => {
      const from = state.fromNode?.id
      const start = dragStart.current
      dragStart.current = null
      if (!from || !start) return
      const p = pointOf(e)
      const hit = document
        .elementsFromPoint(p.clientX, p.clientY)
        .map((el) => el.closest('[data-table-id]'))
        .find(Boolean)
      const to = hit?.getAttribute('data-table-id')
      if (!to) return
      if (to === from && Math.hypot(p.clientX - start.x, p.clientY - start.y) < 40) return
      update((d) => ops.addRel(d, from, to))
    },
    [update],
  )

  // Undo / redo from the keyboard, unless typing in a field.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement
      if (el.closest('input, textarea, select, [contenteditable="true"]')) return
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== 'z') return
      e.preventDefault()
      if (e.shiftKey) redo()
      else undo()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [undo, redo])

  const onDragOver = (e: DragEvent) => {
    if (e.dataTransfer.types.includes(DRAG_NAME)) {
      e.preventDefault()
      e.dataTransfer.dropEffect = 'copy'
    }
  }
  const onDrop = (e: DragEvent) => {
    const raw = e.dataTransfer.getData(DRAG_NAME)
    if (!raw) return
    e.preventDefault()
    const n = JSON.parse(raw) as DroppedName
    const hit = document
      .elementsFromPoint(e.clientX, e.clientY)
      .map((el) => el.closest('[data-table-id]'))
      .find(Boolean)
    const at = rf.screenToFlowPosition({ x: e.clientX, y: e.clientY })
    onDropName?.(n, { x: at.x - 60, y: at.y - 16 }, hit?.getAttribute('data-table-id') ?? null)
  }

  const ctx: ErdCtx = {
    diagram,
    notation,
    editableNames,
    picker,
    setPicker,
    setEnd: (relId, side, end) => update((d) => ops.setEnd(d, relId, side, end)),
    removeRel: (relId) => update((d) => ops.removeRels(d, new Set([relId]))),
    cycleKey: (t, c) => update((d) => ops.cycleKey(d, t, c)),
    setFk: (t, c, fk) => update((d) => ops.updateColumn(d, t, c, { fk })),
    removeColumn: (t, c) => update((d) => ops.removeColumn(d, t, c)),
    removeTable: (t) => update((d) => ops.removeTables(d, new Set([t]))),
    addColumn: (t) => update((d) => ops.addColumn(d, t, '')),
    renameTable: (t, name) => update((d) => ops.renameTable(d, t, name)),
    renameColumn: (t, c, name) => update((d) => ops.updateColumn(d, t, c, { name })),
  }

  return (
    <ErdContext.Provider value={ctx}>
      <div ref={wrap} className="h-full w-full" onDragOver={onDragOver} onDrop={onDrop}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnectStart={onConnectStart}
          onConnectEnd={onConnectEnd}
          connectOnClick={false}
          onNodeDragStart={checkpoint}
          onPaneClick={() => setPicker(null)}
          fitView={fitOnOpen}
          fitViewOptions={{ padding: 0.25, maxZoom: 1 }}
          minZoom={0.3}
          maxZoom={2}
          connectionRadius={30}
          deleteKeyCode={['Backspace', 'Delete']}
        >
          <Background gap={20} size={1.2} color="#cbd5e1" />
          <Controls showInteractive={false} position="bottom-right" />
        </ReactFlow>
      </div>
    </ErdContext.Provider>
  )
}

export function ErdCanvas(props: Props) {
  return (
    <ReactFlowProvider>
      <Canvas {...props} />
    </ReactFlowProvider>
  )
}
