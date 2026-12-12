import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'

const MIN = { left: 220, middle: 320, right: 300 }
const MAX_LEFT = 480
const STEP = 16

interface Widths {
  left: number
  right: number
}

function useWide() {
  const query = '(min-width: 1024px)'
  const [wide, setWide] = useState(() => matchMedia(query).matches)
  useEffect(() => {
    const mq = matchMedia(query)
    const on = () => setWide(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return wide
}

function load(key: string, defaults: Widths): Widths {
  try {
    const raw = localStorage.getItem(key)
    if (raw) {
      const w = JSON.parse(raw) as Partial<Widths>
      if (typeof w.left === 'number' && typeof w.right === 'number') return { left: w.left, right: w.right }
    }
  } catch {
    /* use defaults */
  }
  return defaults
}

/**
 * Keep every column at its minimum, whatever the window width.
 * With the left column collapsed it takes no space, but its width is kept for when it comes back.
 */
export function clampWidths(w: Widths, total: number, leftCollapsed = false): Widths {
  if (!total) return w
  let left = Math.min(MAX_LEFT, Math.max(MIN.left, w.left))
  if (leftCollapsed) {
    return { left: Math.round(left), right: Math.round(Math.max(MIN.right, Math.min(w.right, total - MIN.middle))) }
  }
  let right = Math.max(MIN.right, w.right)
  const over = left + right + MIN.middle - total
  if (over > 0) {
    // Take space back from the right column first, then the left.
    const fromRight = Math.min(over, right - MIN.right)
    right -= fromRight
    left = Math.max(MIN.left, left - (over - fromRight))
  }
  return { left: Math.round(left), right: Math.round(right) }
}

interface Props {
  /** localStorage key for the saved widths, e.g. "tq.cols.levels". */
  storageKey: string
  defaults: Widths
  /** Hide the left column and give its space to the editor. */
  leftCollapsed?: boolean
  /** Exactly three children: left, middle and right column. */
  children: [ReactNode, ReactNode, ReactNode]
}

/**
 * Three columns with draggable dividers on wide screens (stacked below 1024px).
 * Dividers also take arrow keys; double-click one to restore the default widths.
 */
export function ResizableColumns({ storageKey, defaults, leftCollapsed = false, children }: Props) {
  const [left, middle, right] = children
  const wide = useWide()
  const box = useRef<HTMLDivElement>(null)
  const [total, setTotal] = useState(0)
  const [saved, setSaved] = useState(() => load(storageKey, defaults))
  const [dragging, setDragging] = useState<'left' | 'right' | null>(null)
  const drag = useRef<{ side: 'left' | 'right'; startX: number; start: Widths } | null>(null)

  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(() => setTotal(el.clientWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [wide])

  const widths = clampWidths(saved, total, leftCollapsed)
  const leftWidth = leftCollapsed ? 0 : widths.left

  const save = (w: Widths) => {
    const c = clampWidths(w, total, leftCollapsed)
    setSaved(c)
    try {
      localStorage.setItem(storageKey, JSON.stringify(c))
    } catch {
      /* not persisted */
    }
  }

  const onDown = (side: 'left' | 'right') => (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { side, startX: e.clientX, start: widths }
    setDragging(side)
  }
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.startX
    const next = d.side === 'left' ? { ...d.start, left: d.start.left + dx } : { ...d.start, right: d.start.right - dx }
    setSaved(clampWidths(next, total, leftCollapsed))
  }
  const onUp = () => {
    if (!drag.current) return
    drag.current = null
    setDragging(null)
    save(saved)
  }
  const onKey = (side: 'left' | 'right') => (e: KeyboardEvent<HTMLDivElement>) => {
    const dir = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0
    if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault()
      const big = e.key === 'End' ? 1 : -1
      save(side === 'left' ? { ...widths, left: widths.left + big * 9999 } : { ...widths, right: widths.right - big * 9999 })
      return
    }
    if (!dir) return
    e.preventDefault()
    const step = (e.shiftKey ? STEP * 4 : STEP) * dir
    save(side === 'left' ? { ...widths, left: widths.left + step } : { ...widths, right: widths.right - step })
  }

  if (!wide) {
    return (
      <div ref={box} className="grid min-h-full">
        {!leftCollapsed && left}
        {middle}
        {right}
      </div>
    )
  }

  const handle = (side: 'left' | 'right') => {
    const value = side === 'left' ? widths.left : widths.right
    return (
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label={side === 'left' ? 'Resize left column' : 'Resize right column'}
        aria-valuenow={value}
        aria-valuemin={side === 'left' ? MIN.left : MIN.right}
        tabIndex={0}
        title="Drag to resize · double-click to reset"
        onPointerDown={onDown(side)}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onKeyDown={onKey(side)}
        onDoubleClick={() => save(defaults)}
        className="group absolute top-0 bottom-0 z-20 w-2 -translate-x-1/2 cursor-col-resize touch-none outline-none"
        style={side === 'left' ? { left: leftWidth } : { left: total - widths.right }}
      >
        <div
          className={`mx-auto h-full w-0.5 transition-colors group-hover:bg-sky-400 group-focus-visible:bg-sky-500 ${
            dragging === side ? 'bg-sky-500' : 'bg-transparent'
          }`}
        />
      </div>
    )
  }

  return (
    <div
      ref={box}
      className={`relative grid h-full ${dragging ? 'cursor-col-resize select-none' : ''}`}
      style={{
        gridTemplateColumns: leftCollapsed ? `minmax(0,1fr) ${widths.right}px` : `${widths.left}px minmax(0,1fr) ${widths.right}px`,
      }}
    >
      {!leftCollapsed && left}
      {middle}
      {right}
      {/* While dragging, keep the preview iframes from swallowing pointer events. */}
      {dragging && <div className="absolute inset-0 z-10" />}
      {!leftCollapsed && handle('left')}
      {handle('right')}
    </div>
  )
}
