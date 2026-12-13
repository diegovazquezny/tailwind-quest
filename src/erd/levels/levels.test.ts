import { describe, expect, it } from 'vitest'
import { ERD_LEVELS } from '.'
import { gradeErd } from '../grade'
import type { Diagram } from '../model'
import { buildDiagram, type SemDiagram } from '../spec'

/** Lay out a semantic answer as an editable diagram. */
const draw = (s: SemDiagram): Diagram =>
  buildDiagram({
    tables: Object.fromEntries(
      s.tables.map((t, i) => [t.name, [i * 250, 0, t.columns.map((c) => `${c.name}${c.pk ? '*' : ''}${c.fk ? `>${c.fk}` : ''}`)]]),
    ),
    rels: s.rels.map((r) => {
      const l = { '1one': '||', '0one': '|o', '1many': '}|', '0many': '}o' }[`${r.aEnd.min}${r.aEnd.max}`]
      const rr = { '1one': '||', '0one': 'o|', '1many': '|{', '0many': 'o{' }[`${r.bEnd.min}${r.bEnd.max}`]
      return `${r.a} ${l}--${rr} ${r.b}`
    }),
  })

describe('ERD levels', () => {
  it('are numbered in order with unique titles', () => {
    ERD_LEVELS.forEach((l, i) => expect(l.id).toBe(i + 1))
    expect(new Set(ERD_LEVELS.map((l) => l.title)).size).toBe(ERD_LEVELS.length)
  })

  for (const level of ERD_LEVELS) {
    describe(`${level.id}. ${level.title}`, () => {
      const sols = [level.solution, ...(level.accept ?? [])]

      it('solution and accepted variants pass', () => {
        for (const s of sols) expect(gradeErd(draw(s), sols).issues).toEqual([])
      })

      it('the starting canvas does not pass', () => {
        const start = level.start ? buildDiagram(level.start) : { tables: [], rels: [] }
        expect(gradeErd(start, sols).pass).toBe(false)
      })

      it('the tray has every name the answer needs', () => {
        for (const t of level.solution.tables) {
          expect(level.tray.tables).toContain(t.name)
          for (const c of t.columns) expect(level.tray.columns ?? []).toContain(c.name)
        }
      })

      it('has hints', () => expect(level.hints.length).toBeGreaterThan(0))
    })
  }
})
