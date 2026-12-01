import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import { publicUrl } from './lib/publicUrl'
import './index.css'

document.documentElement.style.setProperty(
  '--orbit-circle-image',
  `url("${publicUrl('orbit-button-circle-ui.png')}")`,
)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
