import { useCallback, useState } from 'react'
import type { Diagram } from './model'

interface State {
  past: Diagram[]
  present: Diagram
  future: Diagram[]
}

const LIMIT = 100

/** Diagram state with undo/redo. `commit: false` updates without a new undo step (e.g. while dragging). */
export function useHistory(initial: () => Diagram) {
  const [s, setS] = useState<State>(() => ({
    past: [],
    present: initial(),
    future: [],
  }))

  const update = useCallback((fn: (d: Diagram) => Diagram, commit = true) => {
    setS((s) => {
      const next = fn(s.present)
      if (next === s.present) return s
      return commit
        ? {
            past: [...s.past.slice(-LIMIT), s.present],
            present: next,
            future: [],
          }
        : { ...s, present: next }
    })
  }, [])
  /** Save the current state as an undo step before a series of uncommitted updates. */
  const checkpoint = useCallback(
    () =>
      setS((s) => ({
        past: [...s.past.slice(-LIMIT), s.present],
        present: s.present,
        future: [],
      })),
    [],
  )
  const undo = useCallback(
    () =>
      setS((s) =>
        s.past.length
          ? {
              past: s.past.slice(0, -1),
              present: s.past[s.past.length - 1],
              future: [s.present, ...s.future],
            }
          : s,
      ),
    [],
  )
  const redo = useCallback(
    () =>
      setS((s) =>
        s.future.length
          ? {
              past: [...s.past, s.present],
              present: s.future[0],
              future: s.future.slice(1),
            }
          : s,
      ),
    [],
  )
  const reset = useCallback((d: Diagram) => setS({ past: [], present: d, future: [] }), [])

  return {
    diagram: s.present,
    update,
    checkpoint,
    undo,
    redo,
    reset,
    canUndo: s.past.length > 0,
    canRedo: s.future.length > 0,
  }
}
