import { describe, expect, it } from 'vitest'
import { ops } from './ops'
import { buildDiagram } from './spec'

const fkOf = (d: ReturnType<typeof buildDiagram>, table: string, col: string) => {
  const t = d.tables.find((x) => x.name === table)!
  const c = t.columns.find((x) => x.name === col)!
  return d.tables.find((x) => x.id === c.fk)?.name ?? null
}

/** Click the key badge until it reads FK. */
const toFk = (d: ReturnType<typeof buildDiagram>, table: string, col: string) => {
  const t = d.tables.find((x) => x.name === table)!
  const c = t.columns.find((x) => x.name === col)!
  return ops.cycleKey(ops.cycleKey(d, t.id, c.id), t.id, c.id)
}

describe('cycleKey', () => {
  it('cycles none → PK → FK → PK+FK → none', () => {
    let d = buildDiagram({ tables: { A: [0, 0, ['x']], B: [0, 0] } })
    const [t] = d.tables
    const states = []
    for (let i = 0; i < 4; i++) {
      d = ops.cycleKey(d, t.id, t.columns[0].id)
      const c = d.tables[0].columns[0]
      states.push(`${c.pk ? 'PK' : ''}${c.fk ? 'FK' : ''}` || 'none')
    }
    expect(states).toEqual(['PK', 'FK', 'PKFK', 'none'])
  })

  it('points a new foreign key at the table its name mentions', () => {
    const d = buildDiagram({
      tables: { Student: [0, 0], Course: [0, 0], Enrollment: [0, 0, ['student_id', 'course_id']] },
      rels: ['Course ||--o{ Enrollment', 'Student ||--o{ Enrollment'],
    })
    expect(fkOf(toFk(d, 'Enrollment', 'student_id'), 'Enrollment', 'student_id')).toBe('Student')
    expect(fkOf(toFk(d, 'Enrollment', 'course_id'), 'Enrollment', 'course_id')).toBe('Course')
    const h = buildDiagram({ tables: { Doctor: [0, 0], Department: [0, 0, ['head_doctor_id']] } })
    expect(fkOf(toFk(h, 'Department', 'head_doctor_id'), 'Department', 'head_doctor_id')).toBe('Doctor')
  })

  it('falls back to a related table, then to the table itself for self-references', () => {
    const d = buildDiagram({ tables: { User: [0, 0], Message: [0, 0, ['sender_id']] }, rels: ['User ||--o{ Message'] })
    expect(fkOf(toFk(d, 'Message', 'sender_id'), 'Message', 'sender_id')).toBe('User')
    const e = buildDiagram({ tables: { Employee: [0, 0, ['manager_id']], Desk: [0, 0] }, rels: ['Employee |o--o{ Employee'] })
    expect(fkOf(toFk(e, 'Employee', 'manager_id'), 'Employee', 'manager_id')).toBe('Employee')
  })
})

describe('removeTables', () => {
  it('drops its lines and clears foreign keys that pointed at it', () => {
    const d = buildDiagram({ tables: { A: [0, 0, ['id*']], B: [0, 0, ['a_id>A']] }, rels: ['A ||--o{ B'] })
    const out = ops.removeTables(d, new Set([d.tables[0].id]))
    expect(out.rels).toEqual([])
    expect(out.tables[0].columns[0].fk).toBeNull()
  })
})
