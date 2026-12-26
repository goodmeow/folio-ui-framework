import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'folio-ui-prj/styles.css'
import 'folio-ui-prj/base.css'
import './docs.css'
import { App } from './App'

const root = document.getElementById('root')

if (!root) {
  throw new Error('Folio docs root element #root was not found')
}

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
