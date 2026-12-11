import { compile } from '../lib/compile'
import { waitForFrame, queue, type PreviewApi } from '../lib/frame'
import { compareTrees, type Diff } from './compare'
import type { Level } from '../problems/types'

export interface GradeResult {
  pass: boolean
  /** 0–100: how far from the untouched starter (0) to a full match (100). */
  match: number
  diffs: Diff[]
  /** A compile/runtime error or a structural mismatch, shown instead of diffs. */
  blocker: string | null
}

const HEIGHT = 900

/** Two hidden iframes, one for the target and one for the learner's code. */
class GradeFrames {
  private frames: Promise<[HTMLIFrameElement, PreviewApi][]> | null = null
  private run = queue()

  private boot() {
    this.frames ??= Promise.all(
      [0, 1].map(async (i) => {
        const f = document.createElement('iframe')
        f.src = `${import.meta.env.BASE_URL}preview.html`
        f.title = `grader-${i}`
        f.setAttribute('aria-hidden', 'true')
        f.tabIndex = -1
        Object.assign(f.style, {
          position: 'fixed', left: '-20000px', top: '0', width: '480px', height: `${HEIGHT}px`,
          border: '0', opacity: '0', pointerEvents: 'none',
        })
        document.body.append(f)
        return [f, await waitForFrame(f)] as [HTMLIFrameElement, PreviewApi]
      }),
    )
    return this.frames
  }

  /** Mismatched checks in each level's untouched starter: the 0% mark on the meter. */
  private baselines = new Map<number, number>()

  async grade(level: Level, userCode: string): Promise<GradeResult> {
    if (!this.baselines.has(level.id)) {
      const b = await this.compareAll(level, level.starter)
      this.baselines.set(level.id, Math.max(1, b.failed))
    }
    const r = await this.compareAll(level, userCode)
    if (r.blocker) return { pass: false, match: 0, diffs: [], blocker: r.blocker }
    const base = this.baselines.get(level.id)!
    const match = r.failed === 0 ? 100 : Math.min(99, Math.max(0, Math.round((1 - r.failed / base) * 100)))
    return { pass: r.failed === 0, match, diffs: r.diffs, blocker: null }
  }

  private compareAll(level: Level, userCode: string): Promise<{ failed: number; diffs: Diff[]; blocker: string | null }> {
    return this.run(async () => {
      const [[tf, target], [uf, user]] = await this.boot()
      const userJs = compile(userCode)
      if (userJs.error !== null) return { failed: 0, diffs: [], blocker: userJs.error }
      const targetJs = compile(level.solution)
      if (targetJs.error !== null) return { failed: 0, diffs: [], blocker: `Level bug: ${targetJs.error}` }

      let failed = 0
      const diffs: Diff[] = []
      const widths = level.viewports ?? [480]
      const modes = level.dark ? [false, true] : [false]

      for (const w of widths) {
        for (const dark of modes) {
          tf.style.width = uf.style.width = `${w}px`
          const ctx = [`${w}px`, dark ? 'dark' : ''].filter(Boolean).join(', ')
          const [, ur] = await Promise.all([target.render(targetJs.js, { dark }), user.render(userJs.js, { dark })])
          if (ur.error) return { failed: 0, diffs: [], blocker: ur.error }

          const base = compareTrees(target.root, user.root, ctx)
          if (base.structural) return { failed: 0, diffs: [], blocker: base.structural }
          failed += base.failed; diffs.push(...base.diffs)

          if (level.states?.length) {
            target.forceStates(true); user.forceStates(true)
            const forced = compareTrees(target.root, user.root, `${ctx}, ${level.states.join('/')}`, { skipTransitions: true })
            target.forceStates(false); user.forceStates(false)
            failed += forced.failed
            // Only report state diffs the base pass didn't already show.
            const seen = new Set(diffs.map((d) => d.path + d.prop))
            diffs.push(...forced.diffs.filter((d) => !seen.has(d.path + d.prop)))
          }
        }
      }
      return { failed, diffs, blocker: null }
    })
  }
}

export const grader = new GradeFrames()
