import { describe, expect, it } from 'vitest'
import { valuesMatch } from './compare'

describe('valuesMatch', () => {
  it('matches identical strings', () => {
    expect(valuesMatch('16px', '16px')).toBe(true)
    expect(valuesMatch('flex', 'flex')).toBe(true)
  })

  it('tolerates sub-pixel differences on px-sized numbers', () => {
    expect(valuesMatch('24px', '24.4px')).toBe(true)
    expect(valuesMatch('24px', '25px')).toBe(false)
  })

  it('is strict with small numbers like oklch lightness', () => {
    expect(valuesMatch('oklch(0.685 0.169 237.323)', 'oklch(0.685 0.169 237.323)')).toBe(true)
    // sky-500 vs sky-600
    expect(valuesMatch('oklch(0.685 0.169 237.323)', 'oklch(0.588 0.158 241.966)')).toBe(false)
    expect(valuesMatch('1px', '2px')).toBe(false)
  })

  it('rejects different shapes', () => {
    expect(valuesMatch('block', 'inline-block')).toBe(false)
    expect(valuesMatch('0px 1px', '0px')).toBe(false)
  })
})
