import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import Sandbox from './Sandbox'
import SelfTest from './SelfTest'
import { useHash } from './lib/hooks'
// The ERD track (and React Flow) loads only when opened.
const ErdLevels = lazy(() => import('./erd/ErdLevels'))
const ErdSandbox = lazy(() => import('./erd/ErdSandbox'))

function Root() {
  const hash = useHash()
  if (hash === '#selftest') return <SelfTest />
  if (hash === '#sandbox') return <Sandbox />
  if (hash === '#erd' || hash === '#erd-sandbox')
    return <Suspense fallback={null}>{hash === '#erd' ? <ErdLevels /> : <ErdSandbox />}</Suspense>
  return <App />
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
)
