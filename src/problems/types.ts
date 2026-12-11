export type ForcedState = 'hover' | 'focus' | 'active'

export interface Problem {
  id: number
  slug: string
  title: string
  /** Short tag shown on the level, e.g. "padding". */
  concept: string
  /** What to build, in plain words. Markdown-ish: `code` spans only. */
  description: string
  /**
   * The finished component. Classes the learner must add are wrapped in « »:
   * the solution drops the marks, the starter drops what's inside them.
   * (« » rather than [[ ]] so arbitrary values like w-[137px] are safe.)
   */
  source: string
  hints: string[]
  /** Pseudo-states the grader also checks by forcing them on. */
  states?: ForcedState[]
  /** Preview widths to grade at (px). Defaults to [480]. */
  viewports?: number[]
  /** Grade with and without the `dark` class on <html>. */
  dark?: boolean
  docs: string
}

export interface Level extends Problem {
  world: number
  solution: string
  starter: string
}

/** Collapse the gaps left in className strings after removing [[ ]] chunks. */
const tidy = (s: string) =>
  s.replace(/className="([^"]*)"/g, (_, v: string) => `className="${v.replace(/\s+/g, ' ').trim()}"`)

export function toLevel(p: Problem, world: number): Level {
  return {
    ...p,
    world,
    solution: p.source.replace(/[«»]/g, ''),
    starter: tidy(p.source.replace(/«[^»]*»/g, '')),
  }
}
