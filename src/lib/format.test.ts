import { describe, expect, it } from 'vitest'
import { formatCode } from './format'

describe('formatCode', () => {
  it('formats messy JSX in the house style', async () => {
    const out = await formatCode(`export default function App(){return <div className="p-4"><p className="text-sm">hi</p></div>;}`)
    expect(out).toBe(`export default function App() {
  return (
    <div className="p-4">
      <p className="text-sm">hi</p>
    </div>
  )
}
`)
  })

  it('throws on code that does not parse', async () => {
    await expect(formatCode('export default function App( {')).rejects.toThrow()
  })
})
