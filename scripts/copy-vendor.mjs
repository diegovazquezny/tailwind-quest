// Copies the libraries the preview iframe needs into public/vendor so the game works offline.
import { copyFileSync, mkdirSync } from 'node:fs'
const out = new URL('../public/vendor/', import.meta.url)
mkdirSync(out, { recursive: true })
const files = {
  'react.js': 'react/umd/react.production.min.js',
  'react-dom.js': 'react-dom/umd/react-dom.production.min.js',
  'tailwind.js': '@tailwindcss/browser/dist/index.global.js',
}
for (const [name, src] of Object.entries(files)) {
  copyFileSync(new URL(`../node_modules/${src}`, import.meta.url), new URL(name, out))
}
console.log('vendor files copied')
