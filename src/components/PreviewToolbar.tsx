export type PreviewWidth = number | 'fit'

const WIDTHS: { w: PreviewWidth; label: string }[] = [
  { w: 375, label: 'Phone' },
  { w: 480, label: 'Small' },
  { w: 768, label: 'Tablet' },
  { w: 1024, label: 'Desktop' },
]

interface Props {
  width: PreviewWidth
  onWidth: (w: PreviewWidth) => void
  dark: boolean
  onDark: (d: boolean) => void
  /** Offer a "Fit" option that uses the pane's own width. */
  fit?: boolean
  /** Widths and dark mode the level grades, marked so the learner checks them. */
  marked?: { widths?: number[]; dark?: boolean }
}

export function PreviewToolbar({ width, onWidth, dark, onDark, fit, marked }: Props) {
  const options = fit ? [{ w: 'fit' as const, label: 'Fit' }, ...WIDTHS] : WIDTHS
  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 px-3 py-2">
      <div className="flex rounded-lg bg-slate-100 p-0.5 text-xs font-medium" role="group" aria-label="Preview width">
        {options.map((o) => (
          <button
            key={o.w}
            onClick={() => onWidth(o.w)}
            aria-pressed={width === o.w}
            title={o.w === 'fit' ? 'Fill the pane' : `${o.w}px`}
            className={`rounded-md px-2.5 py-1 ${width === o.w ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
          >
            {o.label}
            {typeof o.w === 'number' && marked?.widths?.includes(o.w) && <span className="ml-1 text-sky-600">•</span>}
          </button>
        ))}
      </div>
      <button
        onClick={() => onDark(!dark)}
        aria-pressed={dark}
        className={`ml-auto rounded-lg px-2.5 py-1 text-xs font-medium ${dark ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:text-slate-900'} ${marked?.dark ? 'ring-2 ring-sky-400' : ''}`}
      >
        {dark ? '☾ Dark' : '☀ Light'}
      </button>
    </div>
  )
}
