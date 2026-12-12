# Tailwind Quest

A browser game for learning Tailwind CSS: 50 levels from `text-sky-600` to a responsive, dark-mode pricing page.
Write React + Tailwind in the editor; a level clears when your render matches the target.

```bash
npm install
npm run dev
```

- `/#sandbox` is free play: saved snippets, presets (buttons, card, navbar, modal, pricing…) and one big preview.
- The editor formats with Prettier: the Format button, ⇧⌥F / ⌘S, or Auto-format when you click away.
- Progress and sandboxes are saved in localStorage (`tq.progress`, `tq.sandbox`).

## Tests

```bash
npm test            # Vitest: grader value matching, level format, Prettier
npm run test:e2e    # Playwright: grades all 50 levels, plays level 1, sandbox + formatting
```

Pull requests to `main` must pass the `test` check (`.github/workflows/ci.yml`) before they can merge.
Merges to `main` deploy to GitHub Pages (`.github/workflows/deploy.yml`).
`/#selftest` shows the level grading results in the browser.

## How it fits together

- `public/preview.html`: the sandbox page. React 18 UMD + `@tailwindcss/browser` (copied into `public/vendor` by `scripts/copy-vendor.mjs`). Exposes `window.__tq.render()` and `forceStates()`.
- `src/lib/compile.ts`: Sucrase turns the JSX into CommonJS for the sandbox.
- `src/grader/`: renders target and your code in two hidden frames, walks both DOM trees, and compares computed styles and positions. Also checks forced hover/focus/active states, several viewport widths and dark mode where a level asks for them.
- `src/problems/world1–5.ts`: the levels. In `source`, classes the learner must add are wrapped in `« »`. The solution drops the marks, and the starter drops what's inside them.
- `src/App.tsx` + `src/components/`: the three-column UI (level rail, editor, target / match meter / yours).
- `src/Sandbox.tsx` + `src/sandbox/`: sandbox mode, its presets and saved snippets.
- `src/lib/format.ts`: Prettier settings, loaded on first use.
