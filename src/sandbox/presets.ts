import { LEVELS } from '../problems'

export interface Preset {
  name: string
  code: string
}

const fromLevel = (id: number, name: string): Preset => ({ name, code: LEVELS[id - 1].solution + '\n' })

export const PRESETS: Preset[] = [
  {
    name: 'Blank',
    code: `export default function App() {
  return <div className="p-4">Start building</div>
}
`,
  },
  {
    name: 'Buttons',
    code: `const variants = {
  primary: 'bg-sky-600 text-white hover:bg-sky-700',
  secondary: 'bg-white text-slate-900 ring-1 ring-slate-300 hover:bg-slate-50',
  danger: 'bg-rose-600 text-white hover:bg-rose-700',
  ghost: 'text-slate-700 hover:bg-slate-100',
}

function Button({ variant = 'primary', children }) {
  return (
    <button className={'rounded-lg px-4 py-2 text-sm font-semibold transition-colors ' + variants[variant]}>
      {children}
    </button>
  )
}

export default function App() {
  return (
    <div className="flex flex-wrap gap-3">
      <Button>Save</Button>
      <Button variant="secondary">Cancel</Button>
      <Button variant="danger">Delete</Button>
      <Button variant="ghost">More</Button>
    </div>
  )
}
`,
  },
  {
    name: 'Counter (state)',
    code: `import { useState } from 'react'

export default function App() {
  const [count, setCount] = useState(0)
  return (
    <div className="inline-flex items-center gap-4 rounded-xl bg-white p-4 shadow">
      <button onClick={() => setCount(count - 1)} className="h-10 w-10 rounded-full bg-slate-100 text-xl hover:bg-slate-200">
        −
      </button>
      <span className="w-12 text-center text-3xl font-bold tabular-nums">{count}</span>
      <button onClick={() => setCount(count + 1)} className="h-10 w-10 rounded-full bg-sky-500 text-xl text-white hover:bg-sky-600">
        +
      </button>
    </div>
  )
}
`,
  },
  fromLevel(19, 'Profile card'),
  fromLevel(30, 'Navbar'),
  fromLevel(39, 'Form validation'),
  fromLevel(42, 'Modal'),
  fromLevel(50, 'Pricing section'),
]
