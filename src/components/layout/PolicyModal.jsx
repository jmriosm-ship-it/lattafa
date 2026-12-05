import { useEffect, useRef } from 'react'
import useDismiss from '../../hooks/useDismiss'
import './PolicyModal.css'

// Ventana con el texto de una política. Se cierra con Esc, tocando afuera o con la X.
export default function PolicyModal({ policy, onClose }) {
  const panelRef = useRef(null)
  useDismiss(panelRef, onClose)

  useEffect(() => {
    panelRef.current?.focus()
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [])

  return (
    <div className="modal">
      <div className="modal__panel" ref={panelRef} role="dialog" aria-modal="true" aria-labelledby="policy-title" tabIndex={-1}>
        <div className="modal__head">
          <div>
            <h2 id="policy-title">{policy.title}</h2>
            {policy.updated && <p className="modal__updated">Última actualización: {policy.updated}</p>}
          </div>
          <button type="button" className="modal__close" onClick={onClose} aria-label="Cerrar">×</button>
        </div>

        <div className="modal__body">
          {policy.sections.map((s, i) => (
            <section key={i}>
              {s.heading && <h3>{s.heading}</h3>}
              {s.paragraphs.map((p, j) => (
                <p key={j}>{p}</p>
              ))}
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}
