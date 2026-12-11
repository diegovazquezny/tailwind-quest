import { transform } from 'sucrase'

export type Compiled = { js: string; error: null } | { js: null; error: string }

/** JSX/TSX → CommonJS that preview.html can run. */
export function compile(code: string): Compiled {
  try {
    const { code: js } = transform(code, {
      transforms: ['jsx', 'typescript', 'imports'],
      jsxRuntime: 'classic',
      production: true,
    })
    return { js, error: null }
  } catch (e) {
    return { js: null, error: e instanceof Error ? e.message : String(e) }
  }
}
