import { useCallback, useEffect, useState } from 'react'

const KEY = 'tq.progress'

export interface Solved {
  solvedAt: number
  hintsUsed: number
}

export interface Progress {
  current: number
  solved: Record<number, Solved>
  /** In-progress code per level. */
  code: Record<number, string>
  /** Hints revealed per level. */
  hints: Record<number, number>
}

const EMPTY: Progress = { current: 1, solved: {}, code: {}, hints: {} }

function load(): Progress {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY
  } catch {
    return EMPTY
  }
}

export function useProgress() {
  const [progress, setProgress] = useState<Progress>(load)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(progress))
    } catch {
      /* storage full or blocked: progress just won't persist */
    }
  }, [progress])

  const update = useCallback((fn: (p: Progress) => Progress) => setProgress(fn), [])
  return [progress, update] as const
}

/** Stars for a solved level: 3 with no hints, 2 with one, 1 otherwise. */
export const stars = (s: Solved | undefined) => (!s ? 0 : s.hintsUsed === 0 ? 3 : s.hintsUsed === 1 ? 2 : 1)
