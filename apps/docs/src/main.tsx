import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'folio-ui-framework/styles.css'
import 'folio-ui-framework/base.css'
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
