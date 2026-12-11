import type { Problem } from './types'

const D = 'https://tailwindcss.com/docs/'

export const world5: Problem[] = [
  {
    id: 41, slug: 'badge', title: 'Notification badge', concept: 'absolute position',
    description: 'Pin the red count to the button’s top-right corner, 8px outside it. The wrapper has to be the positioning parent.',
    source: `export default function App() {
  return (
    <div className="«relative» inline-block">
      <button className="rounded-lg bg-slate-800 px-4 py-2 text-white">Inbox</button>
      <span className="«absolute -right-2 -top-2» rounded-full bg-rose-500 px-2 text-xs font-bold text-white">
        3
      </span>
    </div>
  )
}`,
    hints: ['`absolute` positions against the nearest `relative` ancestor.', 'Negative offsets use a leading dash: `-top-2`.', 'Wrapper: `relative`. Badge: `absolute -right-2 -top-2`.'],
    docs: D + 'position',
  },
  {
    id: 42, slug: 'modal', title: 'Modal overlay', concept: 'z-index & centering',
    description: 'Cover the panel with the dim overlay (z 10), then center the dialog on top (z 20) using `left-1/2 top-1/2` and negative half translates.',
    source: `export default function App() {
  return (
    <div className="relative h-64 overflow-hidden rounded-lg border border-slate-200">
      <p className="p-4">Page content behind the dialog.</p>
      <div className="«absolute inset-0 z-10» bg-slate-900/60" />
      <div className="«absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2» w-56 rounded-xl bg-white p-5 shadow-xl">
        <h2 className="font-semibold">Delete file?</h2>
        <p className="mt-1 text-sm text-slate-500">This can't be undone.</p>
      </div>
    </div>
  )
}`,
    hints: ['`inset-0` stretches an absolute element over its parent.', 'Higher `z-` stacks on top.', 'Overlay: `absolute inset-0 z-10`. Dialog: `absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2`.'],
    docs: D + 'z-index',
  },
  {
    id: 43, slug: 'sticky', title: 'Sticky header', concept: 'sticky position',
    description: 'Keep the header stuck to the top of the scrolling box. Scroll the target to see it.',
    source: `export default function App() {
  return (
    <div className="h-48 overflow-y-auto rounded-lg border border-slate-200">
      <header className="«sticky top-0» bg-white px-4 py-2 font-semibold shadow-sm">Inbox</header>
      {Array.from({ length: 12 }, (_, i) => (
        <p key={i} className="border-t border-slate-100 px-4 py-2 text-sm">Message {i + 1}</p>
      ))}
    </div>
  )
}`,
    hints: ['`sticky` needs an edge to stick to.', 'Add `sticky top-0`.'],
    docs: D + 'position#sticky-positioning',
  },
  {
    id: 44, slug: 'truncate', title: 'Too long; didn’t read', concept: 'truncate & line clamp',
    description: 'Cut the title off with an ellipsis on one line, and clamp the body to two lines.',
    source: `export default function App() {
  return (
    <div className="flex w-64 flex-col gap-2">
      <p className="font-medium «truncate»">A very long title that will never fit on one line</p>
      <p className="text-sm text-slate-500 «line-clamp-2»">
        Body text that keeps going and going, well past the point where anyone wants to read
        it in a small card, so we only show the first two lines.
      </p>
    </div>
  )
}`,
    hints: ['`truncate` = no wrap + hidden overflow + ellipsis.', 'Multi-line clipping is `line-clamp-{n}`.', 'Title: `truncate`. Body: `line-clamp-2`.'],
    docs: D + 'line-clamp',
  },
  {
    id: 45, slug: 'gradient', title: 'Gradient', concept: 'gradients',
    description: 'Fill the banner with a left-to-right gradient from `sky-500` via `fuchsia-500` to `amber-400`.',
    source: `export default function App() {
  return <div className="h-32 rounded-xl «bg-linear-to-r from-sky-500 via-fuchsia-500 to-amber-400»" />
}`,
    hints: ['Direction is `bg-linear-to-r` (v3 called it `bg-gradient-to-r`).', 'Color stops: `from-*`, `via-*`, `to-*`.', 'Add `bg-linear-to-r from-sky-500 via-fuchsia-500 to-amber-400`.'],
    docs: D + 'background-image#adding-a-linear-gradient',
  },
  {
    id: 46, slug: 'transforms', title: 'Twist and shout', concept: 'transforms',
    description: 'Rotate the first square 12°, scale the second to 125%, and move the third down 16px.',
    source: `export default function App() {
  return (
    <div className="flex gap-8 p-4">
      <div className="h-16 w-16 rounded bg-sky-400 «rotate-12»" />
      <div className="h-16 w-16 rounded bg-amber-400 «scale-125»" />
      <div className="h-16 w-16 rounded bg-rose-400 «translate-y-4»" />
    </div>
  )
}`,
    hints: ['`rotate-*`, `scale-*` and `translate-*` each set their own property.', 'Add `rotate-12`, `scale-125` and `translate-y-4`.'],
    docs: D + 'rotate',
  },
  {
    id: 47, slug: 'animate', title: 'Loading…', concept: 'animation',
    description: 'Spin the ring and pulse the label.',
    source: `export default function App() {
  return (
    <div className="flex items-center gap-3">
      <div className="h-6 w-6 rounded-full border-4 border-sky-200 border-t-sky-600 «animate-spin»" />
      <span className="text-slate-500 «animate-pulse»">Loading…</span>
    </div>
  )
}`,
    hints: ['Built-in animations: `animate-spin`, `animate-ping`, `animate-pulse`, `animate-bounce`.', 'Ring: `animate-spin`. Label: `animate-pulse`.'],
    docs: D + 'animation',
  },
  {
    id: 48, slug: 'arbitrary', title: 'Off the scale', concept: 'arbitrary values',
    description: 'Hit exact values the scale doesn’t have: width 137px, background `#1da1f2`, padding 13px, 15px text and 10px corners.',
    source: `export default function App() {
  return (
    <div className="«w-[137px] rounded-[10px] bg-[#1da1f2] p-[13px] text-[15px]» text-white">
      Custom sizes
    </div>
  )
}`,
    hints: ['Square brackets take any CSS value: `w-[137px]`.', 'Colors work too: `bg-[#1da1f2]`.', 'Add `w-[137px] rounded-[10px] bg-[#1da1f2] p-[13px] text-[15px]`.'],
    docs: D + 'adding-custom-styles#using-arbitrary-values',
  },
  {
    id: 49, slug: 'space-divide', title: 'Lists without margins', concept: 'space & divide',
    description: 'Put 16px between the heading and the list using the parent, and draw `slate-200` lines between list items.',
    source: `export default function App() {
  return (
    <div className="w-64 «space-y-4»">
      <h2 className="font-semibold">Folders</h2>
      <ul className="rounded-lg border border-slate-200 «divide-y divide-slate-200»">
        <li className="px-4 py-3">Inbox</li>
        <li className="px-4 py-3">Drafts</li>
        <li className="px-4 py-3">Archive</li>
      </ul>
    </div>
  )
}`,
    hints: ['`space-y-*` adds margin between children.', '`divide-y` adds borders between children; `divide-{color}` colors them.', 'Wrapper: `space-y-4`. List: `divide-y divide-slate-200`.'],
    docs: D + 'margin#adding-space-between-children',
  },
  {
    id: 50, slug: 'pricing', title: 'Final boss: pricing', concept: 'everything',
    description: 'A responsive pricing section. Section: padding 10 from `md`, `slate-900` in dark mode, white title in dark. Cards: three columns from `md`. Featured card: relative, `xl` shadow, 2px `sky-500` ring, its badge pinned 12px above the top, 16px from the right. Perks: 8px apart. Buttons: featured gets a `sky-500`→`indigo-500` gradient with white text that darkens one shade on hover; others are `slate-100` with `slate-900` text and `slate-200` on hover.',
    source: `const plans = [
  { name: 'Hobby', price: 0, perks: ['1 project', 'Community support'] },
  { name: 'Pro', price: 19, perks: ['Unlimited projects', 'Email support', 'Analytics'], featured: true },
  { name: 'Team', price: 49, perks: ['Everything in Pro', 'SSO', 'Audit log'] },
]

export default function App() {
  return (
    <section className="rounded-2xl bg-slate-50 p-6 «md:p-10 dark:bg-slate-900»">
      <h2 className="text-center text-3xl font-bold text-slate-900 «dark:text-white»">Simple pricing</h2>
      <div className="mt-8 grid gap-6 «md:grid-cols-3»">
        {plans.map((p) => (
          <div
            key={p.name}
            className={'rounded-xl bg-white p-6 dark:bg-slate-800 ' + (p.featured ? '«relative shadow-xl ring-2 ring-sky-500»' : 'shadow')}
          >
            {p.featured && (
              <span className="«absolute -top-3 right-4» rounded-full bg-sky-500 px-3 py-0.5 text-xs font-semibold text-white">
                Popular
              </span>
            )}
            <h3 className="font-semibold text-slate-900 dark:text-white">{p.name}</h3>
            <p className="mt-2 text-slate-900 dark:text-white">
              <span className="text-4xl font-bold">{'$' + p.price}</span>/mo
            </p>
            <ul className="mt-4 «space-y-2» text-sm text-slate-600 dark:text-slate-300">
              {p.perks.map((x) => (
                <li key={x}>✓ {x}</li>
              ))}
            </ul>
            <button
              className={
                'mt-6 w-full rounded-lg px-4 py-2 font-semibold ' +
                (p.featured
                  ? '«bg-linear-to-r from-sky-500 to-indigo-500 text-white hover:from-sky-600 hover:to-indigo-600»'
                  : '«bg-slate-100 text-slate-900 hover:bg-slate-200»')
              }
            >
              Choose {p.name}
            </button>
          </div>
        ))}
      </div>
    </section>
  )
}`,
    hints: [
      'Work top-down: section, grid, featured card, badge, perks, buttons. Watch the match meter climb.',
      'Section: `md:p-10 dark:bg-slate-900`; title: `dark:text-white`; grid: `md:grid-cols-3`.',
      'Featured: `relative shadow-xl ring-2 ring-sky-500`; badge: `absolute -top-3 right-4`; perks: `space-y-2`.',
      'Buttons: `bg-linear-to-r from-sky-500 to-indigo-500 text-white hover:from-sky-600 hover:to-indigo-600` and `bg-slate-100 text-slate-900 hover:bg-slate-200`.',
    ],
    states: ['hover'],
    viewports: [375, 768],
    dark: true,
    docs: D + 'responsive-design',
  },
]
