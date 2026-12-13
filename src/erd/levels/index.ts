import type { ErdLevel, ErdWorld } from './types'
import { world1 } from './world1'
import { world2 } from './world2'
import { world3 } from './world3'
import { world4 } from './world4'
import { world5 } from './world5'

export const ERD_WORLDS: ErdWorld[] = [
  { n: 1, name: 'Entities & one-to-many' },
  { n: 2, name: 'Optional, required & many-to-many' },
  { n: 3, name: 'Attributes & keys' },
  { n: 4, name: 'Junctions, weak & recursive' },
  { n: 5, name: 'Normalization & big schemas' },
]

export const ERD_LEVELS: ErdLevel[] = [...world1, ...world2, ...world3, ...world4, ...world5]
