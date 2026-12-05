import { useEffect } from 'react'
import Ornament from '../ui/Ornament'
import ProductCard from '../catalog/ProductCard'
import { searchProducts } from '../../lib/search'
import './CollectionPage.css'

// Página de una categoría (ej. "Para hombre"): título grande, filtros de la misma familia y productos.
export default function CollectionPage({ category, onSelect, onBack, onOpen }) {
  const { group, item } = category
  const products = searchProducts(item.query)

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [])

  return (
    <div className="cpage">
      <header className="cpage__hero">
        <span className="cpage__ghost" aria-hidden="true">{group.title}</span>
        <div className="cpage__inner">
          <button type="button" className="cpage__back" onClick={onBack}>← Colecciones</button>
          <p className="eyebrow cpage__eyebrow" key={`e-${item.query}`}>{group.title}</p>
          <h1 className="cpage__title" key={item.query}>{item.label}</h1>
          <Ornament />
          <p className="cpage__count">
            {products.length} {products.length === 1 ? 'pieza' : 'piezas'}
          </p>
        </div>
      </header>

      <div className="cpage__body">
        <nav className="cpage__chips" aria-label={`Categorías de ${group.title}`}>
          {group.items.map((it) => (
            <button
              key={it.query}
              type="button"
              className={`cpage__chip ${it.query === item.query ? 'is-active' : ''}`}
              aria-current={it.query === item.query ? 'true' : undefined}
              onClick={() => onSelect(it.query)}
            >
              {it.label}
            </button>
          ))}
        </nav>

        <div className="catalog__body" data-visible="" key={item.query}>
          {products.length > 0 ? (
            <div className="catalog__grid">
              {products.map((p, i) => (
                <ProductCard key={p.id} product={p} index={i} onOpen={onOpen} />
              ))}
            </div>
          ) : (
            <p className="cpage__empty">Pronto tendremos piezas en esta categoría. Escríbenos por WhatsApp y te ayudamos.</p>
          )}
        </div>
      </div>
    </div>
  )
}
