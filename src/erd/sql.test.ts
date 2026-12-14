import { describe, expect, it } from 'vitest'
import { buildDiagram } from './spec'
import { ident, toSql, typeOf } from './sql'

describe('ident', () => {
  it('quotes reserved words and odd names only', () => {
    expect(ident('customer_id')).toBe('customer_id')
    expect(ident('Order')).toBe('"Order"')
    expect(ident('User')).toBe('"User"')
    expect(ident('line item')).toBe('"line item"')
  })
})

describe('typeOf', () => {
  it('guesses from the column name', () => {
    expect(
      ['id', 'customer_id', 'quantity', 'room_number', 'price', 'placed_at', 'visited_on', 'due_date', 'is_active', 'name'].map((n) => typeOf(n)),
    ).toEqual(['INTEGER', 'INTEGER', 'INTEGER', 'INTEGER', 'NUMERIC', 'TIMESTAMP', 'DATE', 'DATE', 'BOOLEAN', 'TEXT'])
  })

  it('gives a foreign key the type of the key it points at', () => {
    const d = buildDiagram({ tables: { Country: [0, 0, ['code*']], City: [0, 0, ['id*', 'country_code>Country']] }, rels: ['Country ||--|{ City'] })
    const { sql } = toSql(d)
    expect(sql).toContain('  code TEXT,')
    expect(sql).toContain('  country_code TEXT NOT NULL,')
  })
})

describe('toSql', () => {
  it('writes a keyed schema with referenced tables first', () => {
    const d = buildDiagram({
      tables: {
        Order: [0, 0, ['id*', 'placed_at', 'customer_id>Customer']],
        Customer: [0, 0, ['id*', 'name']],
      },
      rels: ['Customer ||--o{ Order'],
    })
    expect(toSql(d)).toEqual({
      sql: `CREATE TABLE Customer (
  id INTEGER,
  name TEXT,
  PRIMARY KEY (id)
);

CREATE TABLE "Order" (
  id INTEGER,
  placed_at TIMESTAMP,
  customer_id INTEGER NOT NULL,
  PRIMARY KEY (id),
  FOREIGN KEY (customer_id) REFERENCES Customer (id)
);`,
      notes: [],
    })
  })

  it('leaves an optional foreign key nullable', () => {
    const d = buildDiagram({ tables: { Dept: [0, 0, ['id*']], Emp: [0, 0, ['id*', 'dept_id>Dept']] }, rels: ['Dept |o--o{ Emp'] })
    expect(toSql(d).sql).toContain('  dept_id INTEGER,\n')
  })

  it('handles composite keys, composite foreign keys and self-references', () => {
    const d = buildDiagram({
      tables: {
        Show: [0, 0, ['id*']],
        Episode: [0, 0, ['show_id*>Show', 'episode_number*']],
        Watch: [0, 0, ['id*', 'show_id>Episode', 'episode_number>Episode']],
        Employee: [0, 0, ['id*', 'manager_id>Employee']],
      },
      rels: ['Show ||--|{ Episode', 'Episode ||--o{ Watch', 'Employee |o--o{ Employee'],
    })
    const { sql, notes } = toSql(d)
    expect(notes).toEqual([])
    expect(sql).toContain('PRIMARY KEY (show_id, episode_number),\n  FOREIGN KEY (show_id) REFERENCES Show (id)')
    expect(sql).toContain('FOREIGN KEY (show_id, episode_number) REFERENCES Episode (show_id, episode_number)')
    expect(sql).toContain('  manager_id INTEGER,\n')
    expect(sql).toContain('FOREIGN KEY (manager_id) REFERENCES Employee (id)')
  })

  it('moves foreign keys in a cycle to ALTER TABLE', () => {
    const d = buildDiagram({
      tables: { Department: [0, 0, ['id*', 'head_doctor_id>Doctor']], Doctor: [0, 0, ['id*', 'department_id>Department']] },
      rels: ['Department ||--|{ Doctor', 'Doctor ||--o| Department'],
    })
    const { sql } = toSql(d)
    expect(sql.match(/CREATE TABLE/g)).toHaveLength(2)
    expect(sql).toMatch(/ALTER TABLE \w+ ADD FOREIGN KEY/)
  })

  it('reports unfinished parts instead of writing broken SQL', () => {
    const d = buildDiagram({ tables: { A: [0, 0, ['x']], B: [0, 0, ['a_id>A']] } })
    d.tables.push({ id: 'z', name: '', x: 0, y: 0, columns: [] })
    expect(toSql(d).notes).toEqual([
      'A table without a name was left out.',
      'A has no primary key.',
      'B has no primary key.',
      'B points at A, which has no primary key.',
    ])
  })
})
