import { useRef, useState } from 'react'
import { rectify } from '../lib/rectify'

const START = [[0.08, 0.08], [0.92, 0.08], [0.92, 0.92], [0.08, 0.92]]

// Recortador: se arrastran las 4 esquinas hasta los bordes del producto y la foto se endereza y se recorta.
// Sirve también si la foto está tomada en ángulo (la caja o el frasco quedan de frente).
export default function Cropper({ src, onDone, onCancel }) {
  const [corners, setCorners] = useState(START)
  const [busy, setBusy] = useState(false)
  const imgRef = useRef(null)
  const stageRef = useRef(null)
  const drag = useRef(-1)

  const move = (e) => {
    if (drag.current < 0) return
    const r = stageRef.current.getBoundingClientRect()
    const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width))
    const y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))
    setCorners((c) => c.map((p, i) => (i === drag.current ? [x, y] : p)))
  }

  const apply = () => {
    setBusy(true)
    // Deja pintar "Recortando…" antes del cálculo
    setTimeout(() => {
      try {
        onDone(rectify(imgRef.current, corners))
      } finally {
        setBusy(false)
      }
    }, 30)
  }

  const poly = corners.map(([x, y]) => `${x * 100},${y * 100}`).join(' ')

  return (
    <div className="crop" role="dialog" aria-modal="true" aria-label="Recortar foto">
      <div className="crop__panel">
        <p className="crop__hint">Arrastra los 4 puntos hasta las esquinas del producto (sin el fondo). La foto se recorta y se endereza sola.</p>
        <div className="crop__stage" ref={stageRef} onPointerMove={move} onPointerUp={() => (drag.current = -1)} onPointerCancel={() => (drag.current = -1)}>
          <img ref={imgRef} src={src} crossOrigin="anonymous" alt="Foto para recortar" draggable="false" />
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polygon points={poly} /></svg>
          {corners.map(([x, y], i) => (
            <button
              key={i} type="button" className="crop__handle" style={{ left: `${x * 100}%`, top: `${y * 100}%` }} aria-label={`Esquina ${i + 1}`}
              onPointerDown={(e) => {
                drag.current = i
                e.currentTarget.setPointerCapture(e.pointerId)
              }}
            />
          ))}
        </div>
        <div className="adm__actions crop__actions">
          <button type="button" className="adm__btn adm__btn--solid" onClick={apply} disabled={busy}>{busy ? 'Recortando…' : 'Recortar'}</button>
          <button type="button" className="adm__btn" onClick={() => onDone(src)} disabled={busy}>Usar la foto completa</button>
          <button type="button" className="adm__btn" onClick={onCancel} disabled={busy}>Cancelar</button>
        </div>
      </div>
    </div>
  )
}
