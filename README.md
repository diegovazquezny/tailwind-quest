# Tailwind Quest

A browser game for learning Tailwind CSS: 50 levels from `text-sky-600` to a responsive, dark-mode pricing page.
Write React + Tailwind in the editor; a level clears when your render matches the target.

```bash
npm install
npm run dev
```

- `/#selftest` grades every level's solution (must pass) and starter (must fail).
- Progress is saved in localStorage (`tq.progress`).

## How it fits together

- `public/preview.html`: the sandbox page. React 18 UMD + `@tailwindcss/browser` (copied into `public/vendor` by `scripts/copy-vendor.mjs`). Exposes `window.__tq.render()` and `forceStates()`.
- `src/lib/compile.ts`: Sucrase turns the JSX into CommonJS for the sandbox.
- `src/grader/`: renders target and your code in two hidden frames, walks both DOM trees, and compares computed styles and positions. Also checks forced hover/focus/active states, several viewport widths and dark mode where a level asks for them.
- `src/problems/world1–5.ts`: the levels. In `source`, classes the learner must add are wrapped in `« »`. The solution drops the marks, and the starter drops what's inside them.
- `src/App.tsx` + `src/components/`: the three-column UI (level rail, editor, target / match meter / yours).
