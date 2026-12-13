export type Track = 'tailwind' | 'erd'
type Mode = 'levels' | 'sandbox'

const HREF: Record<Track, Record<Mode, string>> = {
  tailwind: { levels: '#levels', sandbox: '#sandbox' },
  erd: { levels: '#erd', sandbox: '#erd-sandbox' },
}

function Seg<T extends string>({ items, current, label, className }: { items: [T, string, string][]; current: T; label: string; className: string }) {
  return (
    <nav className={`flex rounded-lg bg-slate-100 p-0.5 ${className}`} aria-label={label}>
      {items.map(([key, text, href]) => (
        <a
          key={key}
          href={href}
          aria-current={current === key ? 'page' : undefined}
          className={`flex-1 rounded-md px-3 py-1.5 text-center text-sm font-semibold focus-visible:outline-2 focus-visible:outline-sky-500 ${
            current === key ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          {text}
        </a>
      ))}
    </nav>
  )
}

/** Track (Tailwind | ERD) and mode (Levels | Sandbox) switches. Both live in the URL hash. */
export function ModeSwitch({ mode, track = 'tailwind' }: { mode: Mode; track?: Track }) {
  return (
    <>
      <Seg
        label="Track"
        className="mt-3"
        current={track}
        items={[
          ['tailwind', 'Tailwind', HREF.tailwind[mode]],
          ['erd', 'ERD', HREF.erd[mode]],
        ]}
      />
      <Seg
        label="Mode"
        className="mt-1.5"
        current={mode}
        items={[
          ['levels', 'Levels', HREF[track].levels],
          ['sandbox', 'Sandbox', HREF[track].sandbox],
        ]}
      />
    </>
  )
}
