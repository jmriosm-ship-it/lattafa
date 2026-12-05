import { useEffect, useState } from 'react'
import './Presence.css'

/**
 * Mantiene montado el contenido mientras corre la animación de salida.
 * El CSS reacciona a data-state="open" | "closed".
 */
export default function Presence({ show, children }) {
  const [exited, setExited] = useState(!show)
  const [prevShow, setPrevShow] = useState(show)

  if (show !== prevShow) {
    setPrevShow(show)
    if (show) setExited(false)
  }

  // Seguro: si el navegador no emite animationend (pestaña en segundo plano), desmonta igual.
  useEffect(() => {
    if (show) return undefined
    const t = setTimeout(() => setExited(true), 400)
    return () => clearTimeout(t)
  }, [show])

  const reduceMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!show && (exited || reduceMotion)) return null

  return (
    <div
      className="presence"
      data-state={show ? 'open' : 'closed'}
      onAnimationEnd={(e) => {
        if (!show && e.animationName.endsWith('-out') || e.animationName === 'panel-out') setExited(true)
      }}
    >
      {children}
    </div>
  )
}
