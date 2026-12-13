/** Renders text with `code` spans and **bold** words. */
export function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).map((part, i) =>
        part.startsWith('`') ? (
          <code key={i} className="rounded bg-sky-50 px-1 py-0.5 font-mono text-[0.85em] text-sky-900">
            {part.slice(1, -1)}
          </code>
        ) : part.startsWith('**') ? (
          <strong key={i} className="font-semibold text-slate-900">
            {part.slice(2, -2)}
          </strong>
        ) : (
          part
        ),
      )}
    </>
  )
}
