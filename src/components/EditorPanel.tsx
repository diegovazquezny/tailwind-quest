import { useRef, useState, type ReactNode } from 'react'
import { CodeEditor, type CodeEditorHandle } from './CodeEditor'

const AUTO_KEY = 'tq.autoFormat'
const WRAP_KEY = 'tq.wrap'

/** An on/off preference saved in localStorage, on by default. */
function loadFlag(key: string) {
  try {
    return localStorage.getItem(key) !== 'off'
  } catch {
    return true
  }
}

function saveFlag(key: string, on: boolean) {
  try {
    localStorage.setItem(key, on ? 'on' : 'off')
  } catch {
    /* not persisted */
  }
}

interface Props {
  /** Remount the editor (and its undo history) when this changes. */
  docKey: string | number
  filename: string
  value: string
  onChange: (v: string) => void
  /** Compile or runtime error to show under the editor. */
  error: string | null
  /** Extra controls on the right of the header, e.g. level navigation. */
  actions?: ReactNode
  /** Controls before the filename, e.g. a show-sidebar button. */
  leading?: ReactNode
}

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)

/** The dark editor column: header with Format / Copy / Auto-format, the editor, and errors. */
export function EditorPanel({ docKey, filename, value, onChange, error, actions, leading }: Props) {
  const editor = useRef<CodeEditorHandle>(null)
  const [auto, setAuto] = useState(() => loadFlag(AUTO_KEY))
  const [wrap, setWrap] = useState(() => loadFlag(WRAP_KEY))
  const [formatError, setFormatError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const toggleAuto = () => {
    saveFlag(AUTO_KEY, !auto)
    setAuto(!auto)
  }
  const toggleWrap = () => {
    saveFlag(WRAP_KEY, !wrap)
    setWrap(!wrap)
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      /* clipboard blocked */
    }
  }

  const btn = 'rounded px-2 py-1 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-sky-400'
  return (
    <section className="flex h-[60vh] min-h-0 min-w-0 flex-col bg-[#282c34] lg:h-auto" aria-label="Editor">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 border-b border-white/10 px-4 py-2 text-sm text-slate-400">
        {leading}
        <span className="mr-2 font-mono text-slate-300">{filename}</span>
        <button
          onClick={() => editor.current?.format()}
          className={btn}
          title={`Format with Prettier (${isMac ? '⇧⌥F or ⌘S' : 'Shift+Alt+F or Ctrl+S'})`}
        >
          Format
        </button>
        <label className="flex cursor-pointer items-center gap-1.5 rounded px-2 py-1 hover:text-white" title="Format when you click away from the editor">
          <input type="checkbox" checked={auto} onChange={toggleAuto} className="accent-sky-400" />
          Auto-format
        </label>
        <label className="flex cursor-pointer items-center gap-1.5 rounded px-2 py-1 hover:text-white" title="Wrap long lines instead of scrolling sideways">
          <input type="checkbox" checked={wrap} onChange={toggleWrap} className="accent-sky-400" />
          Wrap
        </label>
        <button onClick={copy} className={btn}>
          {copied ? 'Copied' : 'Copy'}
        </button>
        {actions && <span className="ml-auto flex gap-1">{actions}</span>}
      </div>
      <div className="min-h-0 flex-1">
        <CodeEditor
          key={docKey}
          ref={editor}
          value={value}
          onChange={(v) => {
            setFormatError(null)
            onChange(v)
          }}
          onFormatted={setFormatError}
          wrap={wrap}
          onBlur={() => {
            if (auto) editor.current?.format({ silent: true })
          }}
        />
      </div>
      {(error ?? formatError) && (
        <pre className="max-h-28 overflow-auto border-t border-rose-400/30 bg-rose-950/60 px-4 py-2 font-mono text-xs whitespace-pre-wrap text-rose-200">
          {error ?? `Can't format yet: ${formatError}`}
        </pre>
      )}
    </section>
  )
}
