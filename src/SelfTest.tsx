import { useEffect, useState } from 'react'
import { LEVELS } from './problems'
import { grader } from './grader/grade'

interface Row {
  id: number
  title: string
  solution: string
  starter: string
  ok: boolean
}

/**
 * Open /#selftest: every level's solution must pass against itself and every starter must fail.
 * Results are also on window.__selftest for scripted checks.
 */
export default function SelfTest() {
  const [rows, setRows] = useState<Row[]>([])
  const [done, setDone] = useState(false)

  useEffect(() => {
    let live = true
    ;(async () => {
      const out: Row[] = []
      for (const l of LEVELS) {
        const a = await grader.grade(l, l.solution)
        const b = await grader.grade(l, l.starter)
        const solution = a.pass ? 'pass' : `FAIL ${a.blocker ?? a.diffs.slice(0, 3).map((d) => `${d.path} ${d.prop} ${d.expected}≠${d.actual} (${d.context})`).join('; ')}`
        const starter = b.pass ? 'PASSES (bad)' : `fails (${Math.floor(b.match)}%)`
        out.push({ id: l.id, title: l.title, solution, starter, ok: a.pass && !b.pass })
        if (!live) return
        setRows([...out])
      }
      ;(window as unknown as { __selftest: unknown }).__selftest = out
      setDone(true)
    })()
    return () => {
      live = false
    }
  }, [])

  const bad = rows.filter((r) => !r.ok)
  return (
    <div className="mx-auto max-w-4xl p-6 font-sans">
      <h1 className="font-display text-2xl font-bold">Level self-test</h1>
      <p className="mt-1 text-slate-600" id="summary">
        {done ? `Done: ${rows.length - bad.length}/${rows.length} levels OK` : `Running… ${rows.length}/50`}
      </p>
      <table className="mt-4 w-full text-sm">
        <thead>
          <tr className="text-left text-slate-500">
            <th className="py-1 pr-3">#</th><th className="pr-3">Level</th><th className="pr-3">Solution</th><th>Starter</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className={`border-t border-slate-200 ${r.ok ? '' : 'bg-rose-50'}`}>
              <td className="py-1 pr-3 tabular-nums">{r.id}</td>
              <td className="pr-3">{r.title}</td>
              <td className="pr-3 break-all">{r.solution}</td>
              <td>{r.starter}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
