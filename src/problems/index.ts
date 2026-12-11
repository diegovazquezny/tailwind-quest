import { toLevel, type Level } from './types'
import { world1 } from './world1'
import { world2 } from './world2'
import { world3 } from './world3'
import { world4 } from './world4'
import { world5 } from './world5'

export const WORLDS = [
  { n: 1, name: 'Basics' },
  { n: 2, name: 'Box & type' },
  { n: 3, name: 'Layout' },
  { n: 4, name: 'States & responsive' },
  { n: 5, name: 'Advanced' },
] as const

export const LEVELS: Level[] = [world1, world2, world3, world4, world5].flatMap((w, i) => w.map((p) => toLevel(p, i + 1)))

if (LEVELS.length !== 50 || LEVELS.some((l, i) => l.id !== i + 1)) {
  throw new Error('Levels must be numbered 1–50 in order')
}

export type { Level }
