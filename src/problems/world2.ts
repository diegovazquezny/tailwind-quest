import type { Problem } from './types'

const D = 'https://tailwindcss.com/docs/'

export const world2: Problem[] = [
  {
    id: 11, slug: 'shadow', title: 'Lift off', concept: 'box shadow',
    description: 'Make the card float with a large shadow (`lg`).',
    source: `export default function App() {
  return <div className="rounded-lg bg-white p-6 «shadow-lg»">Floating card</div>
}`,
    hints: ['Shadows go from `shadow-xs` to `shadow-2xl`.', 'Add `shadow-lg`.'],
    docs: D + 'box-shadow',
  },
  {
    id: 12, slug: 'opacity', title: 'Fade out', concept: 'opacity',
    description: 'Fade the second line to half opacity.',
    source: `export default function App() {
  return (
    <div className="text-lg">
      <p>Still here</p>
      <p className="«opacity-50»">Fading away</p>
    </div>
  )
}`,
    hints: ['`opacity-{0–100}` sets opacity as a percentage.', 'Add `opacity-50` to the second line.'],
    docs: D + 'opacity',
  },
  {
    id: 13, slug: 'leading-tracking', title: 'Room to read', concept: 'line height & letter spacing',
    description: 'Give the paragraph loose line height and wide letter spacing.',
    source: `export default function App() {
  return (
    <p className="max-w-xs «leading-loose tracking-wide»">
      Good typography gives every line space to breathe, so long paragraphs stay easy on the eyes.
    </p>
  )
}`,
    hints: ['Line height is `leading-*`, letter spacing is `tracking-*`.', 'Use the `loose` and `wide` sizes.', 'Add `leading-loose tracking-wide`.'],
    docs: D + 'line-height',
  },
  {
    id: 14, slug: 'transform-case', title: 'Shout softly', concept: 'uppercase & italic',
    description: 'Make the label uppercase and italic.',
    source: `export default function App() {
  return <p className="text-sm font-semibold text-slate-500 «uppercase italic»">Featured story</p>
}`,
    hints: ['Case: `uppercase`, `lowercase`, `capitalize`. Style: `italic`.', 'Add `uppercase italic`.'],
    docs: D + 'text-transform',
  },
  {
    id: 15, slug: 'border-side', title: 'Quote marks', concept: 'one-sided borders',
    description: 'Give the quote a 4px `sky-500` border on the left side only.',
    source: `export default function App() {
  return (
    <blockquote className="«border-l-4 border-sky-500» pl-4 text-slate-700">
      Simplicity is the soul of efficiency.
    </blockquote>
  )
}`,
    hints: ['Add a side letter: `border-t`, `border-r`, `border-b`, `border-l`.', 'Width 4 on the left is `border-l-4`.', 'Add `border-l-4 border-sky-500`.'],
    docs: D + 'border-width',
  },
  {
    id: 16, slug: 'display', title: 'Now you see it', concept: 'display',
    description: 'Make both tags `inline-block` so their vertical padding takes up space, and hide the secret one completely.',
    source: `export default function App() {
  return (
    <div>
      <span className="«inline-block» bg-lime-300 px-3 py-2">Tag one</span>{' '}
      <span className="«inline-block» bg-lime-300 px-3 py-2">Tag two</span>
      <span className="«hidden»">Secret</span>
    </div>
  )
}`,
    hints: ['Display classes are just the value: `block`, `inline-block`, `flex`…', '`hidden` sets display to none.', 'Add `inline-block` to both tags and `hidden` to the secret.'],
    docs: D + 'display',
  },
  {
    id: 17, slug: 'max-width', title: 'Center column', concept: 'max width & auto margin',
    description: 'Cap the panel at the `xs` max width (320px) and center it horizontally.',
    source: `export default function App() {
  return <div className="«mx-auto max-w-xs» bg-sky-100 p-4">A centered column</div>
}`,
    hints: ['`max-w-xs` caps the width.', 'Auto margins on left and right center a block: `mx-auto`.', 'Add `mx-auto max-w-xs`.'],
    docs: D + 'max-width',
  },
  {
    id: 18, slug: 'button-colors', title: 'Call to action', concept: 'color shades',
    description: 'Style the button with a `violet-600` background and white text.',
    source: `export default function App() {
  return (
    <button className="rounded-md «bg-violet-600 text-white» px-4 py-2 font-medium">
      Save changes
    </button>
  )
}`,
    hints: ['You need one `bg-` and one `text-` class.', 'Add `bg-violet-600 text-white`.'],
    docs: D + 'background-color',
  },
  {
    id: 19, slug: 'first-card', title: 'Your first card', concept: 'combine',
    description: 'Build a profile card: max width `sm`, `xl` corners, white background, padding 6 and a medium shadow. The button gets a top margin of 4, `lg` corners, a `sky-500` background, padding x 4 / y 2, and small, semibold white text.',
    source: `export default function App() {
  return (
    <div className="«max-w-sm rounded-xl bg-white p-6 shadow-md»">
      <h2 className="text-lg font-semibold text-slate-900">Ada Lovelace</h2>
      <p className="text-sm text-slate-500">First programmer</p>
      <button className="«mt-4 rounded-lg bg-sky-500 px-4 py-2 text-sm font-semibold text-white»">
        Follow
      </button>
    </div>
  )
}`,
    hints: ['Start with the card: size, corners, background, padding, shadow.', 'Card: `max-w-sm rounded-xl bg-white p-6 shadow-md`.', 'Button: `mt-4 rounded-lg bg-sky-500 px-4 py-2 text-sm font-semibold text-white`.'],
    docs: D + 'padding',
  },
  {
    id: 20, slug: 'decoration', title: 'Fancy links', concept: 'text decoration',
    description: 'Underline the link with a 2px `sky-400` line, offset 4px below the text.',
    source: `export default function App() {
  return (
    <a href="#" className="text-sky-700 «underline decoration-sky-400 decoration-2 underline-offset-4»">
      Read the docs
    </a>
  )
}`,
    hints: ['Start with `underline`, then style it with `decoration-*`.', 'Thickness is `decoration-2`; the gap is `underline-offset-4`.', 'Add `underline decoration-sky-400 decoration-2 underline-offset-4`.'],
    docs: D + 'text-decoration-line',
  },
]
