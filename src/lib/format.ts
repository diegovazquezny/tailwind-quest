/** Prettier options for learner code: matches the style the levels are written in. */
export const PRETTIER_OPTIONS = {
  parser: 'babel-ts',
  semi: false,
  singleQuote: true,
  jsxSingleQuote: false,
  trailingComma: 'all',
  printWidth: 80,
} as const

/** Loads Prettier and its JS plugins on first use, so they stay out of the initial bundle. */
export async function loadPrettier() {
  const [prettier, babel, estree] = await Promise.all([
    import('prettier/standalone'),
    import('prettier/plugins/babel'),
    import('prettier/plugins/estree'),
  ])
  return { prettier, plugins: [babel, estree] }
}

/** Formats JSX/TSX with Prettier. Throws with Prettier's message when the code doesn't parse. */
export async function formatCode(code: string): Promise<string> {
  const { prettier, plugins } = await loadPrettier()
  return prettier.format(code, { ...PRETTIER_OPTIONS, plugins })
}
