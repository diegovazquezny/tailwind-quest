import { describe, expect, it } from 'vitest'
import { buildDiagram, parseRel, spec } from './spec'
import { gradeErd } from './grade'

const lib = spec({ Member: [], Loan: [] }, ['Member ||--o{ Loan'])

describe('spec parsing', () => {
  it('reads Mermaid-style relationships', () => {
    expect(parseRel('Customer ||--o{ Order')).toEqual({
      a: 'Customer',
      b: 'Order',
      aEnd: { min: 1, max: 'one' },
      bEnd: { min: 0, max: 'many' },
    })
    expect(parseRel('A }o--|{ B').aEnd).toEqual({ min: 0, max: 'many' })
    expect(() => parseRel('A --> B')).toThrow()
  })

  it('rejects unknown tables', () => {
    expect(() => spec({ A: [] }, ['A ||--o{ B'])).toThrow(/unknown table "B"/)
  })
})

describe('gradeErd', () => {
  it('passes a correct diagram drawn in either direction', () => {
    expect(
      gradeErd(
        buildDiagram({
          tables: { Member: [0, 0], Loan: [300, 0] },
          rels: ['Member ||--o{ Loan'],
        }),
        [lib],
      ).pass,
    ).toBe(true)
    expect(
      gradeErd(
        buildDiagram({
          tables: { Loan: [0, 0], Member: [300, 0] },
          rels: ['Loan }o--|| Member'],
        }),
        [lib],
      ).pass,
    ).toBe(true)
  })

  it('fails an empty diagram', () => {
    const r = gradeErd({ tables: [], rels: [] }, [lib])
    expect(r.pass).toBe(false)
    expect(r.score).toBe(0)
    expect(r.issues[0]).toMatch(/2 tables are missing/)
  })

  it('names the wrong end without giving the answer', () => {
    const r = gradeErd(
      buildDiagram({
        tables: { Member: [0, 0], Loan: [300, 0] },
        rels: ['Member ||--|| Loan'],
      }),
      [lib],
    )
    expect(r.pass).toBe(false)
    expect(r.issues).toEqual(['Member — Loan: check the Loan end (now "Exactly one", 1).'])
  })

  it('flags missing, extra and duplicate relationships', () => {
    const noLine = gradeErd(buildDiagram({ tables: { Member: [0, 0], Loan: [300, 0] } }), [lib])
    expect(noLine.issues).toContain('Member and Loan should be connected.')
    const twice = gradeErd(
      buildDiagram({
        tables: { Member: [0, 0], Loan: [300, 0] },
        rels: ['Member ||--o{ Loan', 'Member ||--o{ Loan'],
      }),
      [lib],
    )
    expect(twice.issues).toEqual(["There's one relationship too many between Member and Loan."])
  })

  it('flags extra tables and wrong keys', () => {
    const sol = spec({ Member: ['id*'], Loan: ['id*', 'member_id>Member'] }, ['Member ||--o{ Loan'])
    const d = buildDiagram({
      tables: {
        Member: [0, 0, ['id*']],
        Loan: [300, 0, ['id', 'member_id']],
        Library: [0, 300],
      },
      rels: ['Member ||--o{ Loan'],
    })
    const r = gradeErd(d, [sol])
    expect(r.issues).toEqual([
      "Library isn't needed as a table here.",
      'Loan.id should be part of the primary key.',
      'Loan.member_id should be a foreign key.',
    ])
  })

  it('accepts an alternative design, e.g. the 1:1 foreign key on the other side', () => {
    const a = spec({ User: ['id*'], Profile: ['id*', 'user_id>User'] }, ['User ||--|| Profile'])
    const b = spec({ User: ['id*', 'profile_id>Profile'], Profile: ['id*'] }, ['User ||--|| Profile'])
    const d = buildDiagram({
      tables: {
        User: [0, 0, ['id*', 'profile_id>Profile']],
        Profile: [300, 0, ['id*']],
      },
      rels: ['Profile ||--|| User'],
    })
    expect(gradeErd(d, [a]).pass).toBe(false)
    expect(gradeErd(d, [a, b]).pass).toBe(true)
  })

  it('matches self-references whichever way they were drawn', () => {
    const sol = spec({ Employee: [] }, ['Employee |o--o{ Employee'])
    expect(
      gradeErd(
        buildDiagram({
          tables: { Employee: [0, 0] },
          rels: ['Employee }o--o| Employee'],
        }),
        [sol],
      ).pass,
    ).toBe(true)
  })
})
