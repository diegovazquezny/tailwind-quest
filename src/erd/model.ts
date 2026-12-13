/** How many of the table at this end relate to one row of the table at the other end. */
export type Min = 0 | 1
export type Max = 'one' | 'many'
export interface End {
  min: Min
  max: Max
}

export interface Column {
  id: string
  name: string
  pk: boolean
  /** Id of the table this column references, or null. */
  fk: string | null
}

export interface Table {
  id: string
  name: string
  x: number
  y: number
  columns: Column[]
}

/** A relationship line. Each end describes the table it touches (crow's foot convention). */
export interface Rel {
  id: string
  source: string
  target: string
  sourceEnd: End
  targetEnd: End
}

export interface Diagram {
  tables: Table[]
  rels: Rel[]
}

export const EMPTY: Diagram = { tables: [], rels: [] }

let counter = 0
export const uid = (prefix: string) => `${prefix}${Date.now().toString(36)}${(counter++).toString(36)}`

export type EndKey = 'one' | 'zero-one' | 'one-many' | 'zero-many'

export const END_KINDS: { key: EndKey; end: End; label: string }[] = [
  { key: 'one', end: { min: 1, max: 'one' }, label: 'Exactly one' },
  { key: 'zero-one', end: { min: 0, max: 'one' }, label: 'Zero or one' },
  { key: 'one-many', end: { min: 1, max: 'many' }, label: 'One or many' },
  { key: 'zero-many', end: { min: 0, max: 'many' }, label: 'Zero or many' },
]

export const endKey = (e: End): EndKey => (e.max === 'one' ? (e.min ? 'one' : 'zero-one') : e.min ? 'one-many' : 'zero-many')
export const endFromKey = (k: EndKey): End => END_KINDS.find((x) => x.key === k)!.end
export const endLabel = (e: End) => END_KINDS.find((x) => x.key === endKey(e))!.label
/** UML multiplicity for an end. */
export const umlLabel = (e: End) => ({ one: '1', 'zero-one': '0..1', 'one-many': '1..*', 'zero-many': '0..*' })[endKey(e)]
export const sameEnd = (a: End, b: End) => a.min === b.min && a.max === b.max

/** New relationships start as exactly-one on both ends, so every end has to be decided. */
export const DEFAULT_END: End = { min: 1, max: 'one' }
