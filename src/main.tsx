import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import Sandbox from './Sandbox'
import SelfTest from './SelfTest'
import { useHash } from './lib/hooks'

function Root() {
  const hash = useHash()
  if (hash === '#selftest') return <SelfTest />
  if (hash === '#sandbox') return <Sandbox />
  return <App />
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
)
