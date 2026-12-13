import { useCallback, useEffect, useState } from 'react'
import type { Diagram } from './model'
import type { Notation } from './notation'

const KEY = 'tq.erd.progress'

export interface ErdSolved {
  solvedAt: number
  checks: number
  hints: number
}

export interface ErdProgress {
  current: number
  solved: Record<number, ErdSolved>
  /** Work in progress per level. */
  diagrams: Record<number, Diagram>
  hints: Record<number, number>
  /** Check presses per level until solved. */
  checks: Record<number, number>
  notation: Notation
}

const EMPTY: ErdProgress = {
  current: 1,
  solved: {},
  diagrams: {},
  hints: {},
  checks: {},
  notation: 'crow',
}

function load(): ErdProgress {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY
  } catch {
    return EMPTY
  }
}

export function useErdProgress() {
  const [progress, setProgress] = useState<ErdProgress>(load)
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(progress))
    } catch {
      /* storage blocked: progress just won't persist */
    }
  }, [progress])
  const update = useCallback((fn: (p: ErdProgress) => ErdProgress) => setProgress(fn), [])
  return [progress, update] as const
}

/** 3 = within 2 checks and no hints; 2 = at most 1 hint and 5 checks; 1 = otherwise. */
export function erdStars(s: ErdSolved | undefined): number {
  if (!s) return 0
  if (s.hints === 0 && s.checks <= 2) return 3
  if (s.hints <= 1 && s.checks <= 5) return 2
  return 1
}
