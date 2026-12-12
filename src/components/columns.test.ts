import { describe, expect, it } from 'vitest'
import { clampWidths } from './ResizableColumns'

describe('clampWidths', () => {
  it('keeps widths that fit', () => {
    expect(clampWidths({ left: 290, right: 520 }, 1440)).toEqual({ left: 290, right: 520 })
  })

  it('enforces column minimums and the left maximum', () => {
    expect(clampWidths({ left: 100, right: 100 }, 1440)).toEqual({ left: 220, right: 300 })
    expect(clampWidths({ left: 900, right: 300 }, 1440)).toEqual({ left: 480, right: 300 })
  })

  it('shrinks the right column first, then the left, to keep the editor usable', () => {
    // 1100 total: left 290 + middle 320 leaves 490 for the right column.
    expect(clampWidths({ left: 290, right: 800 }, 1100)).toEqual({ left: 290, right: 490 })
    // So narrow that the right is already at its minimum: the left gives way.
    expect(clampWidths({ left: 400, right: 300 }, 900)).toEqual({ left: 280, right: 300 })
  })
})
