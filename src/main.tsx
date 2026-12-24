import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { currentFirm } from './firms.ts'

const { name, accent, accentDark } = currentFirm()
document.title = `${name}: розрахунок натяжної стелі`
document.documentElement.style.setProperty('--accent-light', accent)
document.documentElement.style.setProperty('--accent-dark', accentDark)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
