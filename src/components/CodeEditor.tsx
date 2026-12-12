import { forwardRef, useImperativeHandle, useMemo, useRef } from 'react'
import CodeMirror, { EditorView, keymap, Prec } from '@uiw/react-codemirror'
import { javascript } from '@codemirror/lang-javascript'
import { oneDark } from '@codemirror/theme-one-dark'
import { loadPrettier, PRETTIER_OPTIONS } from '../lib/format'

export interface CodeEditorHandle {
  /**
   * Formats the document in place (undoable). Resolves to an error message, or null.
   * `silent` skips reporting a parse error (used for format-on-blur of half-written code).
   */
  format(opts?: { silent?: boolean }): Promise<string | null>
}

interface Props {
  value: string
  onChange: (v: string) => void
  onFormatted?: (error: string | null) => void
  onBlur?: () => void
  /** Soft-wrap long lines instead of scrolling sideways. */
  wrap?: boolean
}

async function formatView(view: EditorView): Promise<string | null> {
  const code = view.state.doc.toString()
  try {
    const { prettier, plugins } = await loadPrettier()
    const cursor = view.state.selection.main.head
    const { formatted, cursorOffset } = await prettier.formatWithCursor(code, {
      ...PRETTIER_OPTIONS,
      cursorOffset: cursor,
      plugins,
    })
    // The user kept typing while Prettier loaded: don't clobber their edits.
    if (view.state.doc.toString() !== code || formatted === code) return null
    view.dispatch({
      changes: { from: 0, to: view.state.doc.length, insert: formatted },
      selection: { anchor: Math.max(0, Math.min(cursorOffset, formatted.length)) },
      userEvent: 'format',
    })
    return null
  } catch (e) {
    // Prettier's message starts with the useful line; drop the code frame.
    return (e instanceof Error ? e.message : String(e)).split('\n')[0]
  }
}

export const CodeEditor = forwardRef<CodeEditorHandle, Props>(function CodeEditor({ value, onChange, onFormatted, onBlur, wrap = true }, ref) {
  const view = useRef<EditorView | null>(null)
  const cb = useRef({ onFormatted, onBlur })
  cb.current = { onFormatted, onBlur }

  const run = async ({ silent = false } = {}) => {
    if (!view.current) return null
    const err = await formatView(view.current)
    if (!silent || !err) cb.current.onFormatted?.(err)
    return err
  }
  useImperativeHandle(ref, () => ({ format: run }))

  const extensions = useMemo(
    () => [
      javascript({ jsx: true, typescript: true }),
      Prec.highest(
        keymap.of([
          { key: 'Shift-Alt-f', preventDefault: true, run: () => (run(), true) },
          { key: 'Mod-s', preventDefault: true, run: () => (run(), true) },
        ]),
      ),
      EditorView.domEventHandlers({ blur: () => void cb.current.onBlur?.() }),
      ...(wrap ? [EditorView.lineWrapping] : []),
    ],
    [wrap],
  )

  return (
    <CodeMirror
      value={value}
      onChange={onChange}
      onCreateEditor={(v) => (view.current = v)}
      theme={oneDark}
      extensions={extensions}
      height="100%"
      className="h-full"
      basicSetup={{ foldGutter: false, highlightActiveLineGutter: true, autocompletion: false }}
      aria-label="Code editor"
    />
  )
})
