import { useCallback, useEffect, useState } from 'react'
import { EMPTY, type Diagram } from './model'
import type { Notation } from './notation'
import { buildDiagram } from './spec'

const KEY = 'tq.erd.sandbox'

export interface SavedDiagram {
  id: string
  name: string
  diagram: Diagram
  updatedAt: number
}

export interface ErdSandboxState {
  items: SavedDiagram[]
  current: string
  notation: Notation
}

const newId = () => Math.random().toString(36).slice(2, 10)
export const makeSaved = (name: string, diagram: Diagram): SavedDiagram => ({ id: newId(), name, diagram, updatedAt: Date.now() })

/** Starting points for a new diagram. */
export const ERD_PRESETS: { name: string; diagram: () => Diagram }[] = [
  { name: 'Blank', diagram: () => EMPTY },
  {
    name: 'Shop',
    diagram: () =>
      buildDiagram({
        tables: {
          Customer: [0, 0, ['id*', 'email']],
          Order: [320, 0, ['id*', 'placed_at', 'customer_id>Customer']],
          Product: [320, 260, ['id*', 'name', 'price']],
          OrderLine: [640, 120, ['order_id*>Order', 'product_id*>Product', 'quantity']],
        },
        rels: ['Customer ||--o{ Order', 'Order ||--|{ OrderLine', 'Product ||--o{ OrderLine'],
      }),
  },
  {
    name: 'Org chart',
    diagram: () =>
      buildDiagram({
        tables: {
          Department: [0, 0, ['id*', 'name']],
          Employee: [340, 0, ['id*', 'name', 'department_id>Department', 'manager_id>Employee']],
        },
        rels: ['Department ||--o{ Employee', 'Employee |o--o{ Employee'],
      }),
  },
]

function seed(): ErdSandboxState {
  const first = makeSaved('My diagram', ERD_PRESETS[1].diagram())
  return { items: [first], current: first.id, notation: 'crow' }
}

function load(): ErdSandboxState {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const s = JSON.parse(raw) as ErdSandboxState
      if (s.items?.length)
        return { ...s, notation: s.notation ?? 'crow', current: s.items.some((i) => i.id === s.current) ? s.current : s.items[0].id }
    }
  } catch {
    /* fall through to a fresh sandbox */
  }
  return seed()
}

export function useErdSandbox() {
  const [state, setState] = useState<ErdSandboxState>(load)
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
    } catch {
      /* not persisted */
    }
  }, [state])

  const current = state.items.find((i) => i.id === state.current) ?? state.items[0]
  const select = useCallback((id: string) => setState((s) => ({ ...s, current: id })), [])
  const add = useCallback((name: string, diagram: Diagram) => {
    const it = makeSaved(name, diagram)
    setState((s) => ({ ...s, items: [it, ...s.items], current: it.id }))
  }, [])
  const patch = useCallback(
    (id: string, p: Partial<Pick<SavedDiagram, 'name' | 'diagram'>>) =>
      setState((s) => ({ ...s, items: s.items.map((i) => (i.id === id ? { ...i, ...p, updatedAt: Date.now() } : i)) })),
    [],
  )
  const remove = useCallback(
    (id: string) =>
      setState((s) => {
        const items = s.items.filter((i) => i.id !== id)
        if (!items.length) return { ...seed(), notation: s.notation }
        return { ...s, items, current: s.current === id ? items[0].id : s.current }
      }),
    [],
  )
  const setNotation = useCallback((notation: Notation) => setState((s) => ({ ...s, notation })), [])

  return { items: state.items, current, notation: state.notation, select, add, patch, remove, setNotation }
}

/** Hand a diagram to the sandbox from a level ("Open in sandbox"). */
export function addToErdSandbox(name: string, diagram: Diagram) {
  const s = load()
  const it = makeSaved(name, diagram)
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...s, items: [it, ...s.items], current: it.id }))
  } catch {
    /* not persisted */
  }
}
