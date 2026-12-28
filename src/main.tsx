import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import Root from './Root.tsx'
import { startOfflineApp } from './installApp'
import { startRemind } from './remind'

startOfflineApp() // 📲 opens without internet, new versions
startRemind() // 🔔 one message a day

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
)
