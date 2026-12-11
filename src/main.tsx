import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import SelfTest from './SelfTest'

createRoot(document.getElementById('root')!).render(
  <StrictMode>{location.hash === '#selftest' ? <SelfTest /> : <App />}</StrictMode>,
)
