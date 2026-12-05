import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import Root from './Root.jsx'
import { loadCatalog } from './lib/catalog'

async function start() {
  // La tienda espera (máximo 2,5 s) a leer lo que hay en el panel para no mostrar un instante el catálogo viejo.
  if (!window.location.pathname.startsWith('/admin')) await Promise.race([loadCatalog(), new Promise((r) => setTimeout(r, 2500))])
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <Root />
    </StrictMode>,
  )
}
start()
