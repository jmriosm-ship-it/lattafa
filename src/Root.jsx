import { lazy, Suspense } from 'react'
import App from './App.jsx'
import CartProvider from './context/CartProvider.jsx'

// /admin abre el panel de administración; cualquier otra dirección, la tienda.
const Admin = lazy(() => import('./pages/Admin.jsx'))
const isAdmin = window.location.pathname.startsWith('/admin')

export default function Root() {
  if (isAdmin) return <Suspense fallback={null}><Admin /></Suspense>
  return (
    <CartProvider>
      <App />
    </CartProvider>
  )
}
