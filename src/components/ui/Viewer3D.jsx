import { useEffect, useRef, useState } from 'react'
import './Viewer3D.css'

// Visor 3D (three.js) armado con las fotos de cada lado del producto.
//   model = { mode: 'box' | 'bottle' | 'watch', front, faces: { back, left, right, top, bottom }, depth, color }
//   box:   caja del perfume con una foto por cara (la que falte toma el color del borde del frente).
//   watch: reloj con la foto de la carátula (front) y de la parte de atrás (faces.back).
export default function Viewer3D({ model, name }) {
  const mountRef = useRef(null)
  const apiRef = useRef(null)
  const [state, setState] = useState('loading') // loading | ready | failed
  const { mode = 'box', front, faces, depth = 0.7, color, outlines } = model

  useEffect(() => {
    let disposed = false
    let api = null
    import('../../lib/box3d')
      .then(({ createBoxScene }) => {
        if (disposed) return
        api = createBoxScene(mountRef.current, { image: front, faces: faces ?? {}, depth, name, mode, color, outlines })
        apiRef.current = api
        setState('ready')
      })
      .catch(() => !disposed && setState('failed'))
    return () => {
      disposed = true
      apiRef.current = null
      api?.dispose()
    }
  }, [front, faces, depth, name, mode, color, outlines])

  if (state === 'failed') {
    return (
      <div className="v3d v3d--fallback">
        <img src={front} alt={name} />
      </div>
    )
  }

  return (
    <div className="v3d">
      <div ref={mountRef} className="v3d__mount" />
      {state === 'loading' && <div className="v3d__skeleton" role="status" aria-label="Cargando modelo 3D" />}
      {state === 'ready' && <p className="v3d__hint">↔ Arrastra para girar {model.thing ?? (mode === 'watch' ? 'el reloj' : mode === 'bottle' ? 'el frasco' : 'la caja')}</p>}
      {state === 'ready' && (
        <div className="v3d__zoom">
          <button type="button" aria-label="Acercar" onClick={() => apiRef.current?.zoom(-0.15)}>+</button>
          <button type="button" aria-label="Alejar" onClick={() => apiRef.current?.zoom(0.15)}>−</button>
        </div>
      )}
    </div>
  )
}
