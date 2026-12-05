import { useEffect, useRef, useState } from 'react'
import { searchProducts } from '../../lib/search'
import useDismiss from '../../hooks/useDismiss'
import './SearchPanel.css'

const SUGGESTIONS = ['Khamrah', 'Asad', 'Yara', 'Reloj', 'Perfume']

// Buscador desplegable: escribe o pega, ve resultados al instante y elige uno.
export default function SearchPanel({ onSubmit, onClose }) {
  const [text, setText] = useState('')
  const inputRef = useRef(null)
  const panelRef = useRef(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])
  useDismiss(panelRef, onClose)

  const all = searchProducts(text)
  const results = text.trim() ? all.slice(0, 5) : []
  const submit = (q) => onSubmit(q.trim())

  return (
    <div className="search" ref={panelRef} role="dialog" aria-label="Buscar en el catálogo">
      <form
        className="search__form"
        onSubmit={(e) => {
          e.preventDefault()
          submit(text)
        }}
      >
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
          <circle cx="11" cy="11" r="6.5" /><path d="M20 20l-4.2-4.2" />
        </svg>
        <input
          ref={inputRef}
          type="search"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Busca un perfume o reloj"
          aria-label="Buscar"
          autoComplete="off"
        />
        {text && (
          <button type="button" className="search__clear" onClick={() => { setText(''); inputRef.current?.focus() }}>
            Borrar
          </button>
        )}
      </form>

      {!text.trim() && (
        <div className="search__sugg">
          <span>Prueba con</span>
          {SUGGESTIONS.map((s) => (
            <button key={s} type="button" onClick={() => submit(s)}>{s}</button>
          ))}
        </div>
      )}

      {text.trim() && (
        <ul className="search__list">
          {results.map((p) => (
            <li key={p.id}>
              <button type="button" onClick={() => submit(p.name)}>
                <span className="search__name">{p.name}</span>
                <span className="search__meta">{p.type === 'perfume' ? 'Perfume' : 'Reloj'} · {p.note}</span>
              </button>
            </li>
          ))}
          {!results.length && <li className="search__empty">No encontramos "{text.trim()}". Prueba con otra palabra o escríbenos por WhatsApp.</li>}
        </ul>
      )}

      {results.length > 0 && (
        <button type="button" className="search__all" onClick={() => submit(text)}>
          Ver todos los resultados ({all.length})
        </button>
      )}
    </div>
  )
}
