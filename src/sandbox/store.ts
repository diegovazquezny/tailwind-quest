import { useCallback, useEffect, useState } from 'react'
import { PRESETS } from './presets'

const KEY = 'tq.sandbox'

export interface Snippet {
  id: string
  name: string
  code: string
  updatedAt: number
}

export interface SandboxState {
  items: Snippet[]
  current: string
}

const newId = () => Math.random().toString(36).slice(2, 10)

export function makeSnippet(name: string, code: string): Snippet {
  return { id: newId(), name, code, updatedAt: Date.now() }
}

function seed(): SandboxState {
  const first = makeSnippet('Playground', PRESETS[1].code)
  return { items: [first], current: first.id }
}

function load(): SandboxState {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const s = JSON.parse(raw) as SandboxState
      if (s.items?.length) return s.items.some((i) => i.id === s.current) ? s : { ...s, current: s.items[0].id }
    }
  } catch {
    /* fall through to a fresh sandbox */
  }
  return seed()
}

export function useSandbox() {
  const [state, setState] = useState<SandboxState>(load)
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
    } catch {
      /* not persisted */
    }
  }, [state])

  const current = state.items.find((i) => i.id === state.current) ?? state.items[0]

  const select = useCallback((id: string) => setState((s) => ({ ...s, current: id })), [])
  const add = useCallback((name: string, code: string) => {
    const sn = makeSnippet(name, code)
    setState((s) => ({ items: [sn, ...s.items], current: sn.id }))
  }, [])
  const patch = useCallback(
    (id: string, p: Partial<Pick<Snippet, 'name' | 'code'>>) =>
      setState((s) => ({ ...s, items: s.items.map((i) => (i.id === id ? { ...i, ...p, updatedAt: Date.now() } : i)) })),
    [],
  )
  const remove = useCallback(
    (id: string) =>
      setState((s) => {
        const items = s.items.filter((i) => i.id !== id)
        if (!items.length) return seed()
        return { items, current: s.current === id ? items[0].id : s.current }
      }),
    [],
  )

  return { items: state.items, current, select, add, patch, remove }
}

/** Hand code over to the sandbox from elsewhere (e.g. "Open in sandbox" on a level). */
export function addToSandbox(name: string, code: string) {
  const s = load()
  const sn = makeSnippet(name, code)
  try {
    localStorage.setItem(KEY, JSON.stringify({ items: [sn, ...s.items], current: sn.id }))
  } catch {
    /* not persisted */
  }
}
