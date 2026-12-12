/** Levels / Sandbox switch. Modes live in the URL hash: '' for levels, '#sandbox'. */
export function ModeSwitch({ mode }: { mode: 'levels' | 'sandbox' }) {
  const tab = (m: 'levels' | 'sandbox', label: string, href: string) => (
    <a
      href={href}
      aria-current={mode === m ? 'page' : undefined}
      className={`flex-1 rounded-md px-3 py-1.5 text-center text-sm font-semibold focus-visible:outline-2 focus-visible:outline-sky-500 ${
        mode === m ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
      }`}
    >
      {label}
    </a>
  )
  return (
    <nav className="mt-3 flex rounded-lg bg-slate-100 p-0.5" aria-label="Mode">
      {tab('levels', 'Levels', '#levels')}
      {tab('sandbox', 'Sandbox', '#sandbox')}
    </nav>
  )
}
