import type { Diagram, Rel, Table } from './model'

/** Words that need quoting as table or column names (the common ones across Postgres, MySQL and SQLite). */
const RESERVED = new Set(
  'all and as asc by case check column constraint create cross default delete desc distinct drop else end exists foreign from full grant group having in index inner insert into is join key left like limit not null offset on or order outer primary references right select table then to union unique update user using values when where with'.split(
    ' ',
  ),
)

export const ident = (name: string) =>
  /^[A-Za-z_][A-Za-z0-9_]*$/.test(name) && !RESERVED.has(name.toLowerCase()) ? name : `"${name.replace(/"/g, '""')}"`

/** No data types in the model, so guess from the name. */
export function typeOf(name: string) {
  const n = name.toLowerCase()
  if (/(^id$|_id$)/.test(n)) return 'INTEGER'
  if (/(^|_)(quantity|qty|count|number|year|floor|capacity|rating|age|position)$/.test(n)) return 'INTEGER'
  if (/(^|_)(price|amount|total|cost|balance|salary)$/.test(n)) return 'NUMERIC'
  if (/_at$/.test(n)) return 'TIMESTAMP'
  if (/(_on|^date|_date)$/.test(n)) return 'DATE'
  if (/^(is|has)_/.test(n)) return 'BOOLEAN'
  return 'TEXT'
}

export interface SqlResult {
  sql: string
  /** Things left out because they aren't finished (unnamed tables or columns, missing keys). */
  notes: string[]
}

/** The relationship end next to `parent` on a line between `child` and `parent`, if there is one. */
function parentEnd(rels: Rel[], child: string, parent: string) {
  const r = rels.find((r) => (r.source === parent && r.target === child) || (r.target === parent && r.source === child))
  if (!r) return null
  if (child === parent) return r.sourceEnd.max === 'one' ? r.sourceEnd : r.targetEnd
  return r.source === parent ? r.sourceEnd : r.targetEnd
}

/** CREATE TABLE statements for a diagram, with primary and foreign keys. */
export function toSql(d: Diagram): SqlResult {
  const notes: string[] = []
  const tables = d.tables.filter((t) => {
    if (!t.name.trim()) notes.push('A table without a name was left out.')
    return t.name.trim()
  })
  const byId = new Map(tables.map((t) => [t.id, t]))
  const pkOf = (t: Table) => t.columns.filter((c) => c.pk && c.name.trim())

  // Referenced tables first; tables in a cycle get their foreign keys afterwards with ALTER TABLE.
  const order: Table[] = []
  const state = new Map<string, 'visiting' | 'done'>()
  const visit = (t: Table) => {
    if (state.get(t.id)) return
    state.set(t.id, 'visiting')
    for (const c of t.columns) {
      const target = c.fk ? byId.get(c.fk) : undefined
      if (target && target.id !== t.id && !state.get(target.id)) visit(target)
    }
    state.set(t.id, 'done')
    order.push(t)
  }
  tables.forEach(visit)
  const created = new Set<string>()

  const statements: string[] = []
  const later: string[] = []
  for (const t of order) {
    const cols = t.columns.filter((c) => {
      if (!c.name.trim()) notes.push(`${t.name}: a column without a name was left out.`)
      return c.name.trim()
    })
    const lines: string[] = []
    /** A foreign key takes the type of the key column it points at (by position for composite keys). */
    const typeFor = (c: Table['columns'][number], depth = 0): string => {
      const target = c.fk ? byId.get(c.fk) : undefined
      if (!target || depth > 4) return typeOf(c.name)
      const tpk = pkOf(target)
      const owner = tables.find((x) => x.columns.includes(c))!
      const siblings = owner.columns.filter((x) => x.fk === target.id && x.name.trim())
      const ref = tpk.length > 1 && siblings.length === tpk.length ? tpk[siblings.indexOf(c)] : tpk[0]
      return ref && ref !== c ? typeFor(ref, depth + 1) : typeOf(c.name)
    }
    for (const c of cols) {
      const target = c.fk ? byId.get(c.fk) : undefined
      const end = target ? parentEnd(d.rels, t.id, target.id) : null
      const notNull = !c.pk && end?.min === 1 ? ' NOT NULL' : ''
      lines.push(`  ${ident(c.name)} ${typeFor(c)}${notNull}`)
    }
    const pk = pkOf(t)
    if (pk.length) lines.push(`  PRIMARY KEY (${pk.map((c) => ident(c.name)).join(', ')})`)
    else notes.push(`${t.name} has no primary key.`)

    // Foreign keys, grouped by target: columns that together match a composite key become one constraint.
    const groups = new Map<string, typeof cols>()
    for (const c of cols) if (c.fk && byId.has(c.fk)) groups.set(c.fk, [...(groups.get(c.fk) ?? []), c])
    for (const [targetId, fkCols] of groups) {
      const target = byId.get(targetId)!
      const tpk = pkOf(target)
      if (!tpk.length) {
        notes.push(`${t.name} points at ${target.name}, which has no primary key.`)
        continue
      }
      const sets = tpk.length > 1 && fkCols.length === tpk.length ? [fkCols] : fkCols.map((c) => [c])
      for (const set of sets) {
        if (set.length !== tpk.length) {
          notes.push(`${t.name}.${set[0].name}: ${target.name} has a ${tpk.length}-column key, so point ${tpk.length} columns at it.`)
          continue
        }
        const clause = `FOREIGN KEY (${set.map((c) => ident(c.name)).join(', ')}) REFERENCES ${ident(target.name)} (${tpk.map((c) => ident(c.name)).join(', ')})`
        if (target.id === t.id || created.has(target.id)) lines.push(`  ${clause}`)
        else later.push(`ALTER TABLE ${ident(t.name)} ADD ${clause};`)
      }
    }
    statements.push(`CREATE TABLE ${ident(t.name)} (\n${lines.join(',\n')}\n);`)
    created.add(t.id)
  }
  return { sql: [...statements, ...later].join('\n\n'), notes }
}
