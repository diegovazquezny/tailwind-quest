/** Computed-style properties compared on every element. */
export const BASE_PROPS = [
  'display', 'position', 'top', 'right', 'bottom', 'left', 'z-index', 'box-sizing',
  'width', 'height', 'max-width', 'min-width', 'max-height', 'min-height', 'aspect-ratio',
  'margin-top', 'margin-right', 'margin-bottom', 'margin-left',
  'padding-top', 'padding-right', 'padding-bottom', 'padding-left',
  'border-top-width', 'border-right-width', 'border-bottom-width', 'border-left-width',
  'border-top-style', 'border-right-style', 'border-bottom-style', 'border-left-style',
  'border-top-color', 'border-right-color', 'border-bottom-color', 'border-left-color',
  'border-top-left-radius', 'border-top-right-radius', 'border-bottom-right-radius', 'border-bottom-left-radius',
  'color', 'background-color', 'background-image', 'opacity', 'box-shadow',
  'outline-style', 'outline-width', 'outline-color', 'outline-offset',
  'font-size', 'font-weight', 'font-style', 'line-height', 'letter-spacing',
  'text-align', 'text-transform', 'text-decoration-line', 'text-decoration-style', 'text-decoration-color',
  'text-underline-offset', 'text-overflow', 'white-space', '-webkit-line-clamp',
  'overflow-x', 'overflow-y', 'visibility',
  'flex-direction', 'flex-wrap', 'justify-content', 'align-items', 'align-self', 'row-gap', 'column-gap',
  'order',
  // flex-grow/basis and grid-template/column-span are left out on purpose: equivalent classes
  // (flex-1 vs grow, col-span-3 vs col-span-full) compute differently but lay out the same,
  // and width/height/position below already catch a wrong layout.
  'object-fit', 'transform', 'translate', 'rotate', 'scale', 'cursor', 'pointer-events',
  'transition-property', 'transition-duration', 'transition-timing-function',
  'animation-name', 'animation-duration', 'animation-timing-function',
] as const

const TRANSITION_PROPS = new Set(['transition-property', 'transition-duration', 'transition-timing-function'])

export interface Diff {
  path: string
  prop: string
  expected: string
  actual: string
  context: string
}

export interface CompareResult {
  checks: number
  failed: number
  diffs: Diff[]
  structural: string | null
}

const NUM = /-?\d*\.?\d+(?:e-?\d+)?/gi

/** Same shape and each number within tolerance (0.5 for px-sized, 0.01 for small ones like oklch). */
export function valuesMatch(a: string, b: string): boolean {
  if (a === b) return true
  if (a.replace(NUM, '#') !== b.replace(NUM, '#')) return false
  const na = a.match(NUM) ?? []
  const nb = b.match(NUM) ?? []
  if (na.length !== nb.length) return false
  return na.every((x, i) => {
    const p = parseFloat(x), q = parseFloat(nb[i])
    const tol = Math.max(Math.abs(p), Math.abs(q)) >= 2 ? 0.5 : 0.01
    return Math.abs(p - q) <= tol
  })
}

/** Colors that inherit currentColor but can't be seen (zero-width border, no outline or decoration on either side). */
function invisible(p: string, e: CSSStyleDeclaration, a: CSSStyleDeclaration): boolean {
  const none = (owner: string, off: string) => e.getPropertyValue(owner) === off && a.getPropertyValue(owner) === off
  const m = p.match(/^border-(top|right|bottom|left)-color$/)
  if (m) return none(`border-${m[1]}-width`, '0px')
  if (p === 'outline-color') return none('outline-style', 'none')
  if (p === 'text-decoration-color' || p === 'text-decoration-style') return none('text-decoration-line', 'none')
  return false
}

function label(el: Element, root: Element): string {
  const parts: string[] = []
  let cur: Element | null = el
  while (cur && cur !== root) {
    const parent: Element | null = cur.parentElement
    let name = cur.tagName.toLowerCase()
    if (parent) {
      const same = [...parent.children].filter((c) => c.tagName === cur!.tagName)
      if (same.length > 1) name += `:nth(${same.indexOf(cur) + 1})`
    }
    parts.unshift(name)
    cur = parent
  }
  return parts.join(' > ')
}

/**
 * Walks both trees in step and compares computed styles plus layout boxes.
 * `skipTransitions` is used for forced-state passes, where transitions are switched off.
 */
export function compareTrees(
  expectedRoot: Element,
  actualRoot: Element,
  context: string,
  opts: { props?: readonly string[]; skipTransitions?: boolean } = {},
): CompareResult {
  const props = (opts.props ?? BASE_PROPS).filter((p) => !(opts.skipTransitions && TRANSITION_PROPS.has(p)))
  const out: CompareResult = { checks: 0, failed: 0, diffs: [], structural: null }
  const eBox = expectedRoot.getBoundingClientRect()
  const aBox = actualRoot.getBoundingClientRect()

  const walk = (e: Element, a: Element) => {
    if (e.tagName !== a.tagName) {
      out.structural = `Expected <${e.tagName.toLowerCase()}> but found <${a.tagName.toLowerCase()}> at ${label(a, actualRoot) || 'root'}`
      return
    }
    if (e !== expectedRoot) {
      const es = e.ownerDocument.defaultView!.getComputedStyle(e)
      const as = a.ownerDocument.defaultView!.getComputedStyle(a)
      const path = label(e, expectedRoot)
      for (const p of props) {
        if (invisible(p, es, as)) continue
        const ev = es.getPropertyValue(p)
        const av = as.getPropertyValue(p)
        out.checks++
        if (!valuesMatch(ev, av)) {
          out.failed++
          out.diffs.push({ path, prop: p, expected: ev, actual: av, context })
        }
      }
      // Where it ended up on screen, relative to the preview root.
      const er = e.getBoundingClientRect()
      const ar = a.getBoundingClientRect()
      for (const [k, ev, av] of [
        ['x', er.left - eBox.left, ar.left - aBox.left],
        ['y', er.top - eBox.top, ar.top - aBox.top],
      ] as const) {
        out.checks++
        if (Math.abs(ev - av) > 1) {
          out.failed++
          out.diffs.push({ path, prop: `position ${k}`, expected: `${Math.round(ev)}px`, actual: `${Math.round(av)}px`, context })
        }
      }
    }
    if (e.children.length !== a.children.length) {
      out.structural = `${label(e, expectedRoot) || 'Your component'} should have ${e.children.length} child element(s), found ${a.children.length}`
      return
    }
    for (let i = 0; i < e.children.length && !out.structural; i++) walk(e.children[i], a.children[i])
  }
  walk(expectedRoot, actualRoot)
  return out
}
