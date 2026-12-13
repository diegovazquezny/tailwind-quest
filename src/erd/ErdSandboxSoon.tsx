import { ModeSwitch } from '../components/ModeSwitch'

/** Placeholder until the ERD sandbox ships. */
export default function ErdSandboxSoon() {
  return (
    <div className="mx-auto max-w-sm px-5 py-10">
      <h1 className="font-display text-xl font-bold tracking-tight">Tailwind Quest</h1>
      <ModeSwitch mode="sandbox" track="erd" />
      <p className="mt-6 text-slate-600">The ERD sandbox is on its way: free-form diagrams, saved drawings and Copy as SQL.</p>
      <a href="#erd" className="mt-4 inline-block font-medium text-sky-700 hover:underline">
        ← Back to ERD levels
      </a>
    </div>
  )
}
