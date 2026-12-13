import type { SemDiagram, StartSpec } from '../spec'

export interface ErdLevel {
  id: number
  world: number
  title: string
  concept: string
  /** The business rules. `backticks` render as code. */
  scenario: string
  /** Names to drag in. Distractors are mixed in with the real ones. */
  tray: { tables: string[]; columns?: string[] }
  /** Tables (and lines) already on the canvas, e.g. for "read this diagram" levels. */
  start?: StartSpec
  solution: SemDiagram
  /** Other correct designs. */
  accept?: SemDiagram[]
  /** Draw in UML only (no notation toggle). */
  uml?: true
  hints: string[]
}

export interface ErdWorld {
  n: number
  name: string
}
