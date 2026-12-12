import { describe, expect, it } from 'vitest'
import { LEVELS } from './index'
import { toLevel } from './types'
import { compile } from '../lib/compile'

describe('toLevel', () => {
  it('drops the marks for the solution and the marked classes for the starter', () => {
    const l = toLevel(
      { id: 1, slug: 's', title: 't', concept: 'c', description: '', hints: [], docs: '',
        source: '<p className="text-sm «font-bold mt-2» italic">x</p>' },
      1,
    )
    expect(l.solution).toBe('<p className="text-sm font-bold mt-2 italic">x</p>')
    expect(l.starter).toBe('<p className="text-sm italic">x</p>')
  })

  it('leaves arbitrary values intact', () => {
    const l = toLevel(
      { id: 1, slug: 's', title: 't', concept: 'c', description: '', hints: [], docs: '',
        source: '<div className="«w-[137px] bg-[#1da1f2]» text-white" />' },
      1,
    )
    expect(l.solution).toContain('w-[137px] bg-[#1da1f2] text-white')
    expect(l.starter).toBe('<div className="text-white" />')
  })
})

describe('levels', () => {
  it('has 50 levels numbered in order across 5 worlds', () => {
    expect(LEVELS).toHaveLength(50)
    LEVELS.forEach((l, i) => {
      expect(l.id).toBe(i + 1)
      expect(l.world).toBe(Math.floor(i / 10) + 1)
    })
  })

  it.each(LEVELS.map((l) => [l.id, l] as const))('level %i compiles and has something to solve', (_, l) => {
    expect(compile(l.solution).error).toBeNull()
    expect(compile(l.starter).error).toBeNull()
    expect(l.starter).not.toBe(l.solution)
    expect(l.source).toMatch(/«[^»]+»/)
    expect(l.hints.length).toBeGreaterThan(0)
    expect(l.docs).toMatch(/^https:\/\/tailwindcss\.com\/docs\//)
  })

  it('has unique slugs', () => {
    expect(new Set(LEVELS.map((l) => l.slug)).size).toBe(50)
  })
})
