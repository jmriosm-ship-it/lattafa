import { useEffect } from 'react'

// Cierra un panel con Escape o al hacer clic fuera. Los botones con
// data-panel-toggle manejan su propio abrir/cerrar.
export default function useDismiss(ref, onClose) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    const onClick = (e) => {
      if (!ref.current?.contains(e.target) && !e.target.closest('[data-panel-toggle]')) onClose()
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onClick)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onClick)
    }
  }, [ref, onClose])
}
