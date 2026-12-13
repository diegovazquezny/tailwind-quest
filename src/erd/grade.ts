import { endLabel, sameEnd, umlLabel, type Diagram } from './model'
import { normalize, type SemDiagram, type SemRel } from './spec'

export interface ErdGrade {
  pass: boolean
  /** 0–100 */
  score: number
  /** Plain-language problems, most important first. Never gives the answer away outright. */
  issues: string[]
}

const key = (s: string) => s.trim().toLowerCase()

/** Compare a learner's model with one correct design. */
function compare(user: SemDiagram, sol: SemDiagram): { issues: string[]; total: number; got: number } {
  const issues: string[] = []
  let total = 0
  let got = 0
  const userTables = new Map(user.tables.map((t) => [key(t.name), t]))
  const solTables = new Map(sol.tables.map((t) => [key(t.name), t]))

  // Tables
  const missing = sol.tables.filter((t) => !userTables.has(key(t.name)))
  total += sol.tables.length
  got += sol.tables.length - missing.length
  if (missing.length) issues.push(`${missing.length} table${missing.length > 1 ? 's are' : ' is'} missing from the story.`)
  for (const t of user.tables) {
    if (!solTables.has(key(t.name))) {
      issues.push(`${t.name} isn't needed as a table here.`)
      got -= 1
    }
  }
  const dupes = user.tables.filter((t, i) => user.tables.findIndex((u) => key(u.name) === key(t.name)) !== i)
  for (const t of dupes) issues.push(`There are two ${t.name} tables.`)
  got -= dupes.length

  // Columns
  for (const st of sol.tables) {
    const ut = userTables.get(key(st.name))
    const ucols = new Map((ut?.columns ?? []).map((c) => [key(c.name), c]))
    const scols = new Map(st.columns.map((c) => [key(c.name), c]))
    let missingCols = 0
    for (const sc of st.columns) {
      total += 1
      const uc = ucols.get(key(sc.name))
      if (!uc) {
        missingCols++
        continue
      }
      const pkOk = uc.pk === sc.pk
      const fkOk = (uc.fk ? key(uc.fk) : null) === (sc.fk ? key(sc.fk) : null)
      if (pkOk && fkOk) got += 1
      if (!pkOk) issues.push(sc.pk ? `${st.name}.${sc.name} should be part of the primary key.` : `${st.name}.${sc.name} shouldn't be a primary key.`)
      if (!fkOk) {
        if (!sc.fk) issues.push(`${st.name}.${sc.name} shouldn't be a foreign key.`)
        else if (!uc.fk) issues.push(`${st.name}.${sc.name} should be a foreign key.`)
        else issues.push(`${st.name}.${sc.name} references the wrong table.`)
      }
    }
    if (ut && missingCols) issues.push(`${st.name} is missing ${missingCols} column${missingCols > 1 ? 's' : ''}.`)
    for (const uc of ut?.columns ?? []) {
      if (!scols.has(key(uc.name))) {
        issues.push(`${st.name}.${uc.name} doesn't belong in ${st.name}.`)
        got -= 1
      }
    }
  }

  // Relationships: match each correct one to a learner line between the same tables.
  const pool = [...user.rels]
  const between = (r: SemRel, a: string, b: string) => (key(r.a) === key(a) && key(r.b) === key(b)) || (key(r.a) === key(b) && key(r.b) === key(a))
  /** Learner's ends lined up with the solution's a/b; for self-references try both ways. */
  const aligned = (u: SemRel, s: SemRel) => {
    const straight = { a: u.aEnd, b: u.bEnd }
    const flipped = { a: u.bEnd, b: u.aEnd }
    if (key(s.a) !== key(s.b)) return key(u.a) === key(s.a) ? straight : flipped
    const score = (x: typeof straight) => Number(sameEnd(x.a, s.aEnd)) + Number(sameEnd(x.b, s.bEnd))
    return score(flipped) > score(straight) ? flipped : straight
  }
  for (const sr of sol.rels) {
    total += 3 // connected + two ends
    const candidates = pool.filter((u) => between(u, sr.a, sr.b))
    if (!candidates.length) {
      if (userTables.has(key(sr.a)) && userTables.has(key(sr.b))) {
        issues.push(sr.a === sr.b ? `${sr.a} should be related to itself.` : `${sr.a} and ${sr.b} should be connected.`)
      } else issues.push('A relationship is missing.')
      continue
    }
    // Prefer the line whose ends already match best.
    const best = candidates
      .map((u) => ({ u, e: aligned(u, sr) }))
      .sort(
        (x, y) =>
          Number(sameEnd(y.e.a, sr.aEnd)) + Number(sameEnd(y.e.b, sr.bEnd)) - (Number(sameEnd(x.e.a, sr.aEnd)) + Number(sameEnd(x.e.b, sr.bEnd))),
      )[0]
    pool.splice(pool.indexOf(best.u), 1)
    got += 1
    const label = sr.a === sr.b ? `${sr.a} → ${sr.b}` : `${sr.a} — ${sr.b}`
    for (const [side, want, have] of [
      [sr.a, sr.aEnd, best.e.a],
      [sr.b, sr.bEnd, best.e.b],
    ] as const) {
      if (sameEnd(want, have)) got += 1
      else issues.push(`${label}: check the ${side} end (now "${endLabel(have)}", ${umlLabel(have)}).`)
    }
  }
  for (const u of pool) {
    issues.push(
      sol.rels.some((s) => between(s, u.a, u.b))
        ? `There's one relationship too many between ${u.a} and ${u.b}.`
        : `${u.a} and ${u.b} shouldn't be directly connected.`,
    )
    got -= 1
  }
  return { issues, total, got }
}

/** Grade against the level's solution and every accepted variant; the closest one wins. */
export function gradeErd(diagram: Diagram, solutions: SemDiagram[]): ErdGrade {
  const user = normalize(diagram)
  const results = solutions.map((s) => compare(user, s))
  const best = results.sort((a, b) => a.issues.length - b.issues.length || b.got / b.total - a.got / a.total)[0]
  const pass = best.issues.length === 0
  const score = pass ? 100 : Math.max(0, Math.min(99, Math.round((best.got / Math.max(1, best.total)) * 100)))
  return { pass, score, issues: best.issues }
}

/** The answer as text, shown as the last hint. */
export function answerText(sol: SemDiagram): string[] {
  const lines = sol.tables.map((t) =>
    t.columns.length ? `${t.name}(${t.columns.map((c) => `${c.name}${c.pk ? ' PK' : ''}${c.fk ? ` FK→${c.fk}` : ''}`).join(', ')})` : t.name,
  )
  const rels = sol.rels.map((r) => `${r.a} [${endLabel(r.aEnd).toLowerCase()}] — [${endLabel(r.bEnd).toLowerCase()}] ${r.b}`)
  return [`Tables: ${lines.join(', ')}`, ...rels]
}
