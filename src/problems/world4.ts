import type { Problem } from './types'

const D = 'https://tailwindcss.com/docs/'

const IMG =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='400'%3E%3Crect width='400' height='400' fill='%2338bdf8'/%3E%3Crect y='260' width='400' height='140' fill='%230c4a6e'/%3E%3Ccircle cx='200' cy='170' r='70' fill='%23fde047'/%3E%3C/svg%3E"

export const world4: Problem[] = [
  {
    id: 31, slug: 'hover', title: 'Hover me', concept: 'hover',
    description: 'When the pointer is over the button, darken its background to `sky-700`. Hover the target to see it.',
    source: `export default function App() {
  return (
    <button className="rounded-lg bg-sky-500 px-4 py-2 text-white «hover:bg-sky-700»">
      Hover me
    </button>
  )
}`,
    hints: ['Prefix any class with `hover:` to apply it only on hover.', 'Add `hover:bg-sky-700`.'],
    states: ['hover'],
    docs: D + 'hover-focus-and-other-states',
  },
  {
    id: 32, slug: 'focus', title: 'Focus ring', concept: 'focus',
    description: 'On focus, turn the border `sky-500`, remove the browser outline, and add a 2px `sky-300` ring. Click into the target field to see it.',
    source: `export default function App() {
  return (
    <input
      className="rounded-md border border-slate-300 px-3 py-2 «focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-300»"
      placeholder="Focus me"
    />
  )
}`,
    hints: ['`focus:` works like `hover:`.', 'Rings are `ring-{width}` and `ring-{color}`.', 'Add `focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-300`.'],
    states: ['focus'],
    docs: D + 'hover-focus-and-other-states#focus',
  },
  {
    id: 33, slug: 'active-disabled', title: 'Press and pause', concept: 'active & disabled',
    description: 'Shrink the first button to 95% while it is pressed. Make the disabled button 40% opaque with a not-allowed cursor.',
    source: `export default function App() {
  return (
    <div className="flex gap-3">
      <button className="rounded-lg bg-emerald-600 px-4 py-2 text-white «active:scale-95»">Press me</button>
      <button disabled className="rounded-lg bg-emerald-600 px-4 py-2 text-white «disabled:cursor-not-allowed disabled:opacity-40»">
        Can't touch this
      </button>
    </div>
  )
}`,
    hints: ['`active:` applies while pressed; `disabled:` applies to disabled elements.', 'Scale is `scale-95`; cursor is `cursor-not-allowed`.', 'First: `active:scale-95`. Second: `disabled:cursor-not-allowed disabled:opacity-40`.'],
    states: ['active'],
    docs: D + 'hover-focus-and-other-states#disabled',
  },
  {
    id: 34, slug: 'transition', title: 'Smooth moves', concept: 'transitions',
    description: 'The button already darkens on hover. Animate only its colors, over 300ms.',
    source: `export default function App() {
  return (
    <button className="rounded-lg bg-emerald-500 px-4 py-2 text-white «transition-colors duration-300» hover:bg-emerald-700">
      Smooth
    </button>
  )
}`,
    hints: ['`transition-colors` limits the animation to color properties.', 'Length is `duration-{ms}`.', 'Add `transition-colors duration-300`.'],
    states: ['hover'],
    docs: D + 'transition-property',
  },
  {
    id: 35, slug: 'group-hover', title: 'Hover the parent', concept: 'group hover',
    description: 'When the pointer is anywhere over the card, turn the title `sky-600`. Mark the card as a group, then react to the group being hovered.',
    source: `export default function App() {
  return (
    <a href="#" className="«group» block rounded-lg border border-slate-200 p-4">
      <h3 className="font-semibold «group-hover:text-sky-600»">Read the guide</h3>
      <p className="text-sm text-slate-500">Hover anywhere on this card.</p>
    </a>
  )
}`,
    hints: ['Put `group` on the parent.', 'Children use `group-hover:` instead of `hover:`.', 'Card: `group`. Title: `group-hover:text-sky-600`.'],
    states: ['hover'],
    docs: D + 'hover-focus-and-other-states#styling-based-on-parent-state',
  },
  {
    id: 36, slug: 'breakpoints', title: 'Grow up', concept: 'breakpoints',
    description: 'From the `md` breakpoint (768px) up, use `xl` text and padding 8. Switch the preview width to compare phone and desktop.',
    source: `export default function App() {
  return (
    <div className="bg-slate-100 p-4 text-sm «md:p-8 md:text-xl»">
      I get bigger on wider screens.
    </div>
  )
}`,
    hints: ['Tailwind is mobile-first: unprefixed classes apply everywhere, `md:` from 768px up.', 'Add `md:p-8 md:text-xl`.'],
    viewports: [375, 1024],
    docs: D + 'responsive-design',
  },
  {
    id: 37, slug: 'responsive-grid', title: 'Responsive grid', concept: 'responsive layout',
    description: 'One column on phones, two from `sm` (640px), four from `lg` (1024px).',
    source: `export default function App() {
  return (
    <div className="grid gap-3 «sm:grid-cols-2 lg:grid-cols-4»">
      {['Plan', 'Build', 'Test', 'Ship'].map((s) => (
        <div key={s} className="rounded-lg bg-amber-100 p-4 font-medium">{s}</div>
      ))}
    </div>
  )
}`,
    hints: ['Stack breakpoint prefixes on the same property.', 'Add `sm:grid-cols-2 lg:grid-cols-4`.'],
    viewports: [375, 700, 1100],
    docs: D + 'responsive-design',
  },
  {
    id: 38, slug: 'dark', title: 'Lights out', concept: 'dark mode',
    description: 'In dark mode, give the card a `slate-800` background and white text. Use the moon toggle to preview dark mode.',
    source: `export default function App() {
  return (
    <div className="rounded-xl bg-white p-6 text-slate-900 shadow «dark:bg-slate-800 dark:text-white»">
      <h2 className="text-lg font-semibold">Night shift</h2>
      <p>This card adapts to dark mode.</p>
    </div>
  )
}`,
    hints: ['Prefix with `dark:` to style dark mode.', 'Add `dark:bg-slate-800 dark:text-white`.'],
    dark: true,
    docs: D + 'dark-mode',
  },
  {
    id: 39, slug: 'peer', title: 'Check your input', concept: 'peer state',
    description: 'The email is invalid. Turn its border `rose-500` when invalid, and show the error message only when the field before it is invalid.',
    source: `export default function App() {
  return (
    <label className="block max-w-xs">
      <span className="text-sm font-medium">Email</span>
      <input
        type="email"
        defaultValue="not-an-email"
        className="«peer» mt-1 block w-full rounded border border-slate-300 px-3 py-2 «invalid:border-rose-500»"
      />
      <p className="mt-1 hidden text-sm text-rose-600 «peer-invalid:block»">Please enter a valid email.</p>
    </label>
  )
}`,
    hints: ['`invalid:` styles the input itself.', 'Mark the input with `peer`; a later sibling can then use `peer-invalid:`.', 'Input: `peer invalid:border-rose-500`. Message: `peer-invalid:block`.'],
    docs: D + 'hover-focus-and-other-states#styling-based-on-sibling-state',
  },
  {
    id: 40, slug: 'aspect', title: 'Frame the photo', concept: 'aspect ratio & object fit',
    description: 'Make the image fill the width at a 16:9 ratio, cropping instead of squashing.',
    source: `const IMG = "${IMG}"

export default function App() {
  return <img src={IMG} alt="Sunset" className="«aspect-video w-full object-cover» rounded-lg" />
}`,
    hints: ['`aspect-video` is 16:9.', '`object-cover` crops to fill the box.', 'Add `aspect-video w-full object-cover`.'],
    docs: D + 'aspect-ratio',
  },
]
