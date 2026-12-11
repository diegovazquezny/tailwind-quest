import type { Problem } from './types'

const D = 'https://tailwindcss.com/docs/'

export const world3: Problem[] = [
  {
    id: 21, slug: 'flex-row', title: 'Line them up', concept: 'flex',
    description: 'Put the three boxes side by side in a row.',
    source: `export default function App() {
  return (
    <div className="«flex»">
      <div className="bg-sky-200 p-4">One</div>
      <div className="bg-sky-300 p-4">Two</div>
      <div className="bg-sky-400 p-4">Three</div>
    </div>
  )
}`,
    hints: ['A flex container lays its children out in a row.', 'Add `flex` to the parent.'],
    docs: D + 'display#flex',
  },
  {
    id: 22, slug: 'justify', title: 'Push apart', concept: 'justify content',
    description: 'Push the logo to the left edge and the menu to the right edge.',
    source: `export default function App() {
  return (
    <nav className="flex «justify-between» bg-slate-100 p-4">
      <span className="font-bold">Logo</span>
      <span>Menu</span>
    </nav>
  )
}`,
    hints: ['`justify-*` spreads items along the row.', 'You want the space *between* them.', 'Add `justify-between`.'],
    docs: D + 'justify-content',
  },
  {
    id: 23, slug: 'center', title: 'Dead center', concept: 'align items',
    description: 'Center the badge both horizontally and vertically in the 128px-tall panel.',
    source: `export default function App() {
  return (
    <div className="flex h-32 «items-center justify-center» bg-slate-100">
      <span className="bg-white p-3 shadow">Dead center</span>
    </div>
  )
}`,
    hints: ['`justify-*` works along the row, `items-*` across it.', 'Add `items-center justify-center`.'],
    docs: D + 'align-items',
  },
  {
    id: 24, slug: 'gap', title: 'Personal space', concept: 'gap',
    description: 'Put 16px of space between the chips without using margins.',
    source: `export default function App() {
  return (
    <div className="flex «gap-4»">
      <span className="rounded-full bg-teal-100 px-3 py-1">Design</span>
      <span className="rounded-full bg-teal-100 px-3 py-1">Code</span>
      <span className="rounded-full bg-teal-100 px-3 py-1">Ship</span>
    </div>
  )
}`,
    hints: ['`gap-*` adds space between flex or grid children.', '16px is step 4.', 'Add `gap-4`.'],
    docs: D + 'gap',
  },
  {
    id: 25, slug: 'flex-col', title: 'Stack them', concept: 'flex direction',
    description: 'Stack the buttons in a column, each only as wide as its label.',
    source: `export default function App() {
  return (
    <div className="flex «flex-col items-start» gap-2">
      <button className="rounded bg-slate-800 px-3 py-1 text-white">Profile</button>
      <button className="rounded bg-slate-800 px-3 py-1 text-white">Settings</button>
      <button className="rounded bg-slate-800 px-3 py-1 text-white">Sign out</button>
    </div>
  )
}`,
    hints: ['`flex-col` turns the row into a column.', 'In a column, items stretch to full width unless you align them to the start.', 'Add `flex-col items-start`.'],
    docs: D + 'flex-direction',
  },
  {
    id: 26, slug: 'grow', title: 'Take the rest', concept: 'flex grow',
    description: 'Let the email field grow to fill all the space the button doesn’t use.',
    source: `export default function App() {
  return (
    <div className="flex gap-2">
      <input className="«flex-1» rounded border border-slate-300 px-3 py-2" placeholder="you@example.com" />
      <button className="rounded bg-sky-600 px-4 py-2 text-white">Subscribe</button>
    </div>
  )
}`,
    hints: ['A flex child can grow into leftover space.', '`flex-1` lets it grow and shrink from a zero starting size.', 'Add `flex-1` to the input.'],
    docs: D + 'flex',
  },
  {
    id: 27, slug: 'wrap', title: 'Wrap it up', concept: 'flex wrap',
    description: 'The tags overflow the 256px box. Let them wrap onto new lines.',
    source: `export default function App() {
  const tags = ['react', 'tailwind', 'vite', 'typescript', 'css', 'html', 'design']
  return (
    <div className="flex w-64 «flex-wrap» gap-2 bg-slate-100 p-2">
      {tags.map((t) => (
        <span key={t} className="shrink-0 rounded bg-white px-2 py-1 text-sm">{t}</span>
      ))}
    </div>
  )
}`,
    hints: ['By default flex items stay on one line.', 'Add `flex-wrap`.'],
    docs: D + 'flex-wrap',
  },
  {
    id: 28, slug: 'grid-cols', title: 'Grid time', concept: 'grid columns',
    description: 'Lay the six tiles out in a grid with three equal columns.',
    source: `export default function App() {
  return (
    <div className="grid «grid-cols-3» gap-3">
      {[1, 2, 3, 4, 5, 6].map((n) => (
        <div key={n} className="rounded bg-indigo-100 p-4 text-center">{n}</div>
      ))}
    </div>
  )
}`,
    hints: ['`grid-cols-{n}` makes n equal columns.', 'Add `grid-cols-3`.'],
    docs: D + 'grid-template-columns',
  },
  {
    id: 29, slug: 'col-span', title: 'Span it', concept: 'column span',
    description: 'In the 3-column grid, make Main span two columns and Footer span all three.',
    source: `export default function App() {
  return (
    <div className="grid grid-cols-3 gap-3">
      <div className="«col-span-2» rounded bg-indigo-200 p-4">Main</div>
      <div className="rounded bg-indigo-100 p-4">Side</div>
      <div className="«col-span-3» rounded bg-indigo-300 p-4">Footer</div>
    </div>
  )
}`,
    hints: ['`col-span-{n}` makes a cell cover n columns.', 'Main: `col-span-2`. Footer: `col-span-3`.'],
    docs: D + 'grid-column',
  },
  {
    id: 30, slug: 'navbar', title: 'Navbar', concept: 'combine layout',
    description: 'Build the navbar: brand on the left, links on the right, vertically centered. The links sit in a row with 16px between them.',
    source: `export default function App() {
  return (
    <nav className="«flex items-center justify-between» rounded-lg bg-slate-900 px-4 py-3 text-white">
      <span className="text-lg font-bold">Acme</span>
      <ul className="«flex gap-4» text-sm text-slate-300">
        <li>Docs</li>
        <li>Pricing</li>
        <li>Blog</li>
      </ul>
    </nav>
  )
}`,
    hints: ['Two flex containers: the nav and the list.', 'Nav: `flex items-center justify-between`.', 'List: `flex gap-4`.'],
    docs: D + 'justify-content',
  },
]
