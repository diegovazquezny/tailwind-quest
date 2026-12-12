import { useEffect, useRef, useState } from 'react'
import { waitForFrame, queue, type PreviewApi } from '../lib/frame'

interface Props {
  js: string | null
  /** Virtual viewport width, scaled down to fit the pane; 'fit' uses the pane's width. */
  width: number | 'fit'
  dark: boolean
  label: string
  onError?: (error: string | null) => void
}

/** A live, scaled preview of a compiled component inside preview.html. */
export function PreviewFrame({ js, width: requested, dark, label, onError }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLIFrameElement>(null)
  const api = useRef<Promise<PreviewApi> | null>(null)
  const run = useRef(queue())
  const [size, setSize] = useState({ w: 0, h: 0 })
  const onErrorRef = useRef(onError)
  onErrorRef.current = onError

  useEffect(() => {
    const el = box.current!
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    if (js === null) return
    api.current ??= waitForFrame(frame.current!)
    let live = true
    run.current(async () => {
      const a = await api.current!
      const { error } = await a.render(js, { dark, play: true })
      if (live) onErrorRef.current?.(error)
    })
    return () => {
      live = false
    }
  }, [js, dark])

  const width = requested === 'fit' ? size.w || 480 : requested
  const scale = size.w ? Math.min(1, size.w / width) : 1
  const left = Math.max(0, (size.w - width * scale) / 2)

  return (
    <div ref={box} className={`relative h-full overflow-hidden ${dark ? 'bg-slate-950' : 'bg-white'}`}>
      <iframe
        ref={frame}
        src={`${import.meta.env.BASE_URL}preview.html`}
        title={label}
        className="absolute top-0 origin-top-left border-0"
        style={{
          left,
          width,
          height: size.h / scale || '100%',
          transform: `scale(${scale})`,
          colorScheme: dark ? 'dark' : 'light',
        }}
      />
    </div>
  )
}
