import { uid, type Diagram, type End, type Table } from './model'

/** Name-based (semantic) diagram: what grading compares. Positions and ids don't matter. */
export interface SemColumn {
  name: string
  pk: boolean
  fk: string | null
}
export interface SemTable {
  name: string
  columns: SemColumn[]
}
export interface SemRel {
  a: string
  b: string
  aEnd: End
  bEnd: End
}
export interface SemDiagram {
  tables: SemTable[]
  rels: SemRel[]
}

const LEFT: Record<string, End> = {
  '||': { min: 1, max: 'one' },
  '|o': { min: 0, max: 'one' },
  '}|': { min: 1, max: 'many' },
  '}o': { min: 0, max: 'many' },
}
const RIGHT: Record<string, End> = {
  '||': { min: 1, max: 'one' },
  'o|': { min: 0, max: 'one' },
  '|{': { min: 1, max: 'many' },
  'o{': { min: 0, max: 'many' },
}

/**
 * Parse a relationship in Mermaid's erDiagram style: "Customer ||--o{ Order" means
 * each order has exactly one customer, and a customer has zero or more orders.
 */
export function parseRel(s: string): SemRel {
  const m = s.trim().match(/^(\S+)\s+([|}][|o])--([|o][|{])\s+(\S+)$/)
  if (!m || !LEFT[m[2]] || !RIGHT[m[3]]) throw new Error(`Bad relationship: "${s}"`)
  return { a: m[1], b: m[4], aEnd: LEFT[m[2]], bEnd: RIGHT[m[3]] }
}

/** Column shorthand: "id*" primary key, "member_id>Member" foreign key, "book_id*>Book" both. */
export function parseColumn(s: string): SemColumn {
  const m = s.trim().match(/^([^*>]+)(\*)?(?:>(.+))?$/)
  if (!m) throw new Error(`Bad column: "${s}"`)
  return { name: m[1], pk: !!m[2], fk: m[3] ?? null }
}

/** Build a semantic diagram: spec({ Member: ['id*', 'name'], Loan: [...] }, ['Member ||--o{ Loan']). */
export function spec(tables: Record<string, string[]>, rels: string[] = []): SemDiagram {
  const sem: SemDiagram = {
    tables: Object.entries(tables).map(([name, cols]) => ({
      name,
      columns: cols.map(parseColumn),
    })),
    rels: rels.map(parseRel),
  }
  const names = new Set(sem.tables.map((t) => t.name))
  for (const r of sem.rels) for (const n of [r.a, r.b]) if (!names.has(n)) throw new Error(`Relationship uses unknown table "${n}"`)
  for (const t of sem.tables)
    for (const c of t.columns) if (c.fk && !names.has(c.fk)) throw new Error(`${t.name}.${c.name} references unknown table "${c.fk}"`)
  return sem
}

export interface StartSpec {
  /** Table name → [x, y] (and optional column shorthands). */
  tables: Record<string, [number, number] | [number, number, string[]]>
  rels?: string[]
}

/** Turn a level's starting layout into an editable diagram. */
export function buildDiagram(start: StartSpec): Diagram {
  const entries = Object.entries(start.tables)
  const ids = new Map(entries.map(([name]) => [name, uid('t')]))
  const idOf = (name: string) => {
    const id = ids.get(name)
    if (!id) throw new Error(`Start layout uses unknown table "${name}"`)
    return id
  }
  const tables: Table[] = entries.map(([name, [x, y, cols]]) => ({
    id: idOf(name),
    name,
    x,
    y,
    columns: (cols ?? []).map(parseColumn).map((c) => ({
      id: uid('c'),
      name: c.name,
      pk: c.pk,
      fk: c.fk ? idOf(c.fk) : null,
    })),
  }))
  const rels = (start.rels ?? []).map(parseRel).map((r) => ({
    id: uid('r'),
    source: idOf(r.a),
    target: idOf(r.b),
    sourceEnd: r.aEnd,
    targetEnd: r.bEnd,
  }))
  return { tables, rels }
}

/** Editable diagram → semantic form (ids become names). */
export function normalize(d: Diagram): SemDiagram {
  const name = new Map(d.tables.map((t) => [t.id, t.name]))
  return {
    tables: d.tables.map((t) => ({
      name: t.name,
      columns: t.columns.map((c) => ({
        name: c.name,
        pk: c.pk,
        fk: c.fk ? (name.get(c.fk) ?? null) : null,
      })),
    })),
    rels: d.rels
      .filter((r) => name.has(r.source) && name.has(r.target))
      .map((r) => ({
        a: name.get(r.source)!,
        b: name.get(r.target)!,
        aEnd: r.sourceEnd,
        bEnd: r.targetEnd,
      })),
  }
}
