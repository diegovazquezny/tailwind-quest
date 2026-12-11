import type { Problem } from './types'

const D = 'https://tailwindcss.com/docs/'

export const world1: Problem[] = [
  {
    id: 1, slug: 'text-color', title: 'Paint the words', concept: 'text color',
    description: 'Make the greeting `sky-600` blue. Text colors follow the pattern `text-{color}-{shade}`.',
    source: `export default function App() {
  return <p className="«text-sky-600»">Hello, Tailwind!</p>
}`,
    hints: ['Text color classes start with `text-`.', 'The color is sky, the shade is 600.', 'Add `text-sky-600`.'],
    docs: D + 'color',
  },
  {
    id: 2, slug: 'background', title: 'Fill the box', concept: 'background color',
    description: 'Give the banner an `amber-300` background. The dark text is already there.',
    source: `export default function App() {
  return <div className="«bg-amber-300» text-amber-950">Sunny day ahead</div>
}`,
    hints: ['Background classes start with `bg-`.', 'Add `bg-amber-300`.'],
    docs: D + 'background-color',
  },
  {
    id: 3, slug: 'font-size', title: 'Speak up', concept: 'font size',
    description: 'Make the headline `3xl` (30px).',
    source: `export default function App() {
  return <h1 className="«text-3xl»">Big headline</h1>
}`,
    hints: ['Font sizes also use `text-`, followed by a size like `sm`, `lg` or `2xl`.', 'Add `text-3xl`.'],
    docs: D + 'font-size',
  },
  {
    id: 4, slug: 'font-weight', title: 'Bold move', concept: 'font weight',
    description: 'The line is already `text-xl`. Make it bold (weight 700).',
    source: `export default function App() {
  return <p className="text-xl «font-bold»">Bold move</p>
}`,
    hints: ['Weights run from `font-thin` to `font-black`.', 'Add `font-bold`.'],
    docs: D + 'font-weight',
  },
  {
    id: 5, slug: 'padding', title: 'Breathing room', concept: 'padding',
    description: 'Add 24px of padding on every side of the green box. Tailwind spacing is 4px per step, so 24px is step 6.',
    source: `export default function App() {
  return <div className="bg-emerald-100 «p-6»">Breathing room</div>
}`,
    hints: ['`p-` sets padding on all four sides.', '24 ÷ 4 = 6.', 'Add `p-6`. (`px-6 py-6` works too.)'],
    docs: D + 'padding',
  },
  {
    id: 6, slug: 'margin', title: 'Mind the gap', concept: 'margin',
    description: 'Push the second box 32px down from the first with a top margin.',
    source: `export default function App() {
  return (
    <div>
      <div className="bg-rose-200 p-3">First</div>
      <div className="«mt-8» bg-rose-300 p-3">Second</div>
    </div>
  )
}`,
    hints: ['Margin classes start with `m`; `mt-` is margin-top.', '32px is step 8.', 'Add `mt-8` to the second box.'],
    docs: D + 'margin',
  },
  {
    id: 7, slug: 'size', title: 'Square up', concept: 'width & height',
    description: 'The indigo box has no size yet. Make it a 96px square.',
    source: `export default function App() {
  return <div className="«h-24 w-24» bg-indigo-500" />
}`,
    hints: ['Width is `w-`, height is `h-`, on the same 4px scale.', '96 ÷ 4 = 24.', 'Add `h-24 w-24` (or `size-24`).'],
    docs: D + 'width',
  },
  {
    id: 8, slug: 'border', title: 'Outline it', concept: 'border',
    description: 'Give the box a 2px border in `slate-900`.',
    source: `export default function App() {
  return <div className="«border-2 border-slate-900» p-4">Outlined</div>
}`,
    hints: ['`border-2` sets the width; a color class sets the color.', 'Add `border-2 border-slate-900`.'],
    docs: D + 'border-width',
  },
  {
    id: 9, slug: 'rounded', title: 'Smooth the corners', concept: 'border radius',
    description: 'Turn the button into a full pill shape.',
    source: `export default function App() {
  return (
    <button className="«rounded-full» bg-sky-500 px-4 py-2 text-white">
      Pill button
    </button>
  )
}`,
    hints: ['Radius classes start with `rounded`.', 'The largest one makes a pill.', 'Add `rounded-full`.'],
    docs: D + 'border-radius',
  },
  {
    id: 10, slug: 'text-align', title: 'Center stage', concept: 'text align',
    description: 'Center the text inside the grey panel.',
    source: `export default function App() {
  return <p className="«text-center» bg-slate-100 p-4">Centered text</p>
}`,
    hints: ['Alignment uses `text-left`, `text-center`, `text-right`.', 'Add `text-center`.'],
    docs: D + 'text-align',
  },
]
