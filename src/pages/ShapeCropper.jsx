import { useRef, useState } from 'react'

const clamp = (v) => Math.min(1, Math.max(0, v))

// Recorte por contorno: se tocan muchos puntos alrededor del frasco (tapa redonda incluida).
// Entrega la foto con fondo transparente, recortada a la silueta, y los puntos de la silueta para armar el 3D.
export default function ShapeCropper({ src, onDone, onCancel }) {
  const [pts, setPts] = useState([])
  const [busy, setBusy] = useState(false)
  const imgRef = useRef(null)
  const stageRef = useRef(null)
  const drag = useRef(-1)

  const rel = (e) => {
    const r = stageRef.current.getBoundingClientRect()
    return [clamp((e.clientX - r.left) / r.width), clamp((e.clientY - r.top) / r.height)]
  }
  const add = (e) => {
    if (e.target.closest('.crop__handle')) return
    setPts((p) => [...p, rel(e)])
  }
  const move = (e) => {
    if (drag.current < 0) return
    const next = rel(e)
    setPts((p) => p.map((q, i) => (i === drag.current ? next : q)))
  }

  const apply = () => {
    if (pts.length < 3) return
    setBusy(true)
    setTimeout(() => {
      try {
        const img = imgRef.current
        const sw = img.naturalWidth
        const sh = img.naturalHeight
        const xs = pts.map((p) => p[0] * sw)
        const ys = pts.map((p) => p[1] * sh)
        const x0 = Math.min(...xs)
        const y0 = Math.min(...ys)
        const w = Math.max(...xs) - x0
        const h = Math.max(...ys) - y0
        const scale = Math.min(1, 1400 / Math.max(w, h))
        const canvas = document.createElement('canvas')
        canvas.width = Math.max(2, Math.round(w * scale))
        canvas.height = Math.max(2, Math.round(h * scale))
        const ctx = canvas.getContext('2d')
        ctx.beginPath()
        pts.forEach(([px, py], i) => {
          const x = (px * sw - x0) * scale
          const y = (py * sh - y0) * scale
          if (i) ctx.lineTo(x, y)
          else ctx.moveTo(x, y)
        })
        ctx.closePath()
        ctx.clip()
        ctx.drawImage(img, x0, y0, w, h, 0, 0, canvas.width, canvas.height)
        onDone({ url: canvas.toDataURL('image/png'), outline: pts.map(([px, py]) => [(px * sw - x0) / w, (py * sh - y0) / h]) })
      } finally {
        setBusy(false)
      }
    }, 30)
  }

  const poly = pts.map(([x, y]) => `${x * 100},${y * 100}`).join(' ')

  return (
    <div className="crop" role="dialog" aria-modal="true" aria-label="Recortar el frasco">
      <div className="crop__panel">
        <p className="crop__hint">
          Toca la foto para poner puntos alrededor del frasco, siguiendo su borde (tapa incluida). Entre más puntos en las curvas, mejor la forma.
          Arrastra un punto para corregirlo y toca “Quitar último punto” si te equivocas.
        </p>
        <div className="crop__stage crop__stage--shape" ref={stageRef} onPointerDown={add} onPointerMove={move} onPointerUp={() => (drag.current = -1)} onPointerCancel={() => (drag.current = -1)}>
          <img ref={imgRef} src={src} alt="Foto para recortar" draggable="false" />
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {pts.length >= 3 ? <polygon points={poly} /> : <polyline points={poly} />}
          </svg>
          {pts.map(([x, y], i) => (
            <button
              key={i} type="button" className="crop__handle crop__handle--dot" style={{ left: `${x * 100}%`, top: `${y * 100}%` }} aria-label={`Punto ${i + 1}`}
              onPointerDown={(e) => {
                e.stopPropagation()
                drag.current = i
                e.currentTarget.setPointerCapture(e.pointerId)
              }}
              onDoubleClick={() => setPts((p) => p.filter((_, k) => k !== i))}
            />
          ))}
        </div>
        <p className="adm__help">{pts.length} {pts.length === 1 ? 'punto' : 'puntos'}{pts.length < 3 ? ' (mínimo 3)' : ''}</p>
        <div className="adm__actions crop__actions">
          <button type="button" className="adm__btn adm__btn--solid" onClick={apply} disabled={busy || pts.length < 3}>{busy ? 'Recortando…' : 'Recortar frasco'}</button>
          <button type="button" className="adm__btn" onClick={() => setPts((p) => p.slice(0, -1))} disabled={busy || !pts.length}>Quitar último punto</button>
          <button type="button" className="adm__btn" onClick={() => setPts([])} disabled={busy || !pts.length}>Empezar de nuevo</button>
          <button type="button" className="adm__btn" onClick={onCancel} disabled={busy}>Cancelar</button>
        </div>
      </div>
    </div>
  )
}
