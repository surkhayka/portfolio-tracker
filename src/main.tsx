import { createRoot } from 'react-dom/client'
import App from './App'
import './style.css'

import { hydrate } from './preferences'
hydrate()
  .catch((e) => {
    console.error('Display preferences unavailable', String(e))
  })
  .finally(() => createRoot(document.getElementById('root')!).render(<App />))
