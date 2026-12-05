import { useRef, useState } from 'react'

const clamp = (v) => Math.min(1, Math.max(0, v))

// Recorte por contorno: se tocan muchos puntos alrededor del producto.
// El primer contorno es la silueta; con "Nuevo recorte (hueco)" se marcan huecos que se ven por dentro (el fondo se quita ahí).
// Entrega la foto con fondo transparente, recortada a la silueta, la silueta y los huecos (puntos normalizados al recorte).
export default function ShapeCropper({ src, onDone, onCancel }) {
  const [shapes, setShapes] = useState([[]]) // [silueta, hueco1, hueco2…]
  const [cur, setCur] = useState(0)
  const [busy, setBusy] = useState(false)
  const imgRef = useRef(null)
  const stageRef = useRef(null)
  const drag = useRef(null) // { s, i }

  const rel = (e) => {
    const r = stageRef.current.getBoundingClientRect()
    return [clamp((e.clientX - r.left) / r.width), clamp((e.clientY - r.top) / r.height)]
  }
  const patch = (s, fn) => setShapes((all) => all.map((p, k) => (k === s ? fn(p) : p)))
  const add = (e) => {
    if (e.target.closest('.crop__handle')) return
    const pt = rel(e)
    patch(cur, (p) => [...p, pt])
  }
  const move = (e) => {
    if (!drag.current) return
    const next = rel(e)
    const { s, i } = drag.current
    patch(s, (p) => p.map((q, k) => (k === i ? next : q)))
  }

  const outer = shapes[0]
  const holes = shapes.slice(1).filter((h) => h.length >= 3)
  const pts = shapes[cur]

  const newHole = () => {
    if (shapes[cur].length < 3 && cur > 0) return
    setShapes((all) => [...all, []])
    setCur(shapes.length)
  }
  const removeShape = () => {
    if (cur === 0) return setShapes([[]])
    setShapes((all) => all.filter((_, k) => k !== cur))
    setCur(cur - 1)
  }

  const apply = () => {
    if (outer.length < 3) return
    setBusy(true)
    setTimeout(() => {
      try {
        const img = imgRef.current
        const sw = img.naturalWidth
        const sh = img.naturalHeight
        const xs = outer.map((p) => p[0] * sw)
        const ys = outer.map((p) => p[1] * sh)
        const x0 = Math.min(...xs)
        const y0 = Math.min(...ys)
        const w = Math.max(...xs) - x0
        const h = Math.max(...ys) - y0
        const scale = Math.min(1, 1400 / Math.max(w, h))
        const canvas = document.createElement('canvas')
        canvas.width = Math.max(2, Math.round(w * scale))
        canvas.height = Math.max(2, Math.round(h * scale))
        const ctx = canvas.getContext('2d')
        const path = (poly) => {
          poly.forEach(([px, py], i) => {
            const x = (px * sw - x0) * scale
            const y = (py * sh - y0) * scale
            if (i) ctx.lineTo(x, y)
            else ctx.moveTo(x, y)
          })
          ctx.closePath()
        }
        ctx.save()
        ctx.beginPath()
        path(outer)
        ctx.clip()
        ctx.drawImage(img, x0, y0, w, h, 0, 0, canvas.width, canvas.height)
        ctx.restore()
        // Huecos: se borra la foto dentro de cada uno (queda transparente).
        ctx.globalCompositeOperation = 'destination-out'
        for (const hole of holes) {
          ctx.beginPath()
          path(hole)
          ctx.fill()
        }
        const norm = (poly) => poly.map(([px, py]) => [(px * sw - x0) / w, (py * sh - y0) / h])
        onDone({ url: canvas.toDataURL('image/png'), outline: norm(outer), holes: holes.map(norm) })
      } finally {
        setBusy(false)
      }
    }, 30)
  }

  const fmt = (p) => p.map(([x, y]) => `${x * 100},${y * 100}`).join(' ')

  return (
    <div className="crop" role="dialog" aria-modal="true" aria-label="Recortar el producto">
      <div className="crop__panel">
        <p className="crop__hint">
          Toca la foto para poner puntos alrededor del producto, siguiendo su borde. Entre más puntos en las curvas, mejor la forma.
          ¿Tiene un hueco por donde se ve el fondo (como el espacio entre la correa y el reloj)? Toca “Nuevo recorte (hueco)” y marca ese hueco aparte.
          Arrastra un punto para corregirlo; doble toque lo borra.
        </p>
        <div className="crop__stage crop__stage--shape" ref={stageRef} onPointerDown={add} onPointerMove={move} onPointerUp={() => (drag.current = null)} onPointerCancel={() => (drag.current = null)}>
          <img ref={imgRef} src={src} crossOrigin="anonymous" alt="Foto para recortar" draggable="false" />
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {shapes.map((p, s) => (
              p.length >= 3
                ? <polygon key={s} points={fmt(p)} style={s > 0 ? { stroke: '#ff5a5a', fill: 'rgba(255,90,90,.28)' } : undefined} />
                : <polyline key={s} points={fmt(p)} style={s > 0 ? { stroke: '#ff5a5a' } : undefined} />
            ))}
          </svg>
          {shapes.map((p, s) => p.map(([x, y], i) => (
            <button
              key={`${s}-${i}`} type="button" className="crop__handle crop__handle--dot"
              style={{ left: `${x * 100}%`, top: `${y * 100}%`, ...(s > 0 ? { background: '#ff5a5a' } : null), ...(s === cur ? null : { opacity: 0.6 }) }}
              aria-label={`Punto ${i + 1} de ${s === 0 ? 'la silueta' : `el hueco ${s}`}`}
              onPointerDown={(e) => {
                e.stopPropagation()
                setCur(s)
                drag.current = { s, i }
                e.currentTarget.setPointerCapture(e.pointerId)
              }}
              onDoubleClick={() => patch(s, (q) => q.filter((_, k) => k !== i))}
            />
          )))}
        </div>
        <p className="adm__help">
          {cur === 0 ? 'Silueta' : `Hueco ${cur}`}: {pts.length} {pts.length === 1 ? 'punto' : 'puntos'}{pts.length < 3 ? ' (mínimo 3)' : ''}
          {holes.length ? ` · ${holes.length} ${holes.length === 1 ? 'hueco' : 'huecos'}` : ''}
        </p>
        <div className="adm__actions crop__actions">
          <button type="button" className="adm__btn adm__btn--solid" onClick={apply} disabled={busy || outer.length < 3}>{busy ? 'Recortando…' : 'Recortar'}</button>
          <button type="button" className="adm__btn" onClick={newHole} disabled={busy || outer.length < 3 || (cur > 0 && pts.length < 3)}>Nuevo recorte (hueco)</button>
          <button type="button" className="adm__btn" onClick={() => patch(cur, (p) => p.slice(0, -1))} disabled={busy || !pts.length}>Quitar último punto</button>
          <button type="button" className="adm__btn" onClick={removeShape} disabled={busy || (cur === 0 && !pts.length && shapes.length === 1)}>{cur === 0 ? 'Empezar de nuevo' : 'Quitar este hueco'}</button>
          <button type="button" className="adm__btn" onClick={onCancel} disabled={busy}>Cancelar</button>
        </div>
      </div>
    </div>
  )
}
