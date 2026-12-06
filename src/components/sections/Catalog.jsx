import { useState } from 'react'
import Section from '../layout/Section'
import SectionHeading from '../ui/SectionHeading'
import Button from '../ui/Button'
import FilterTabs from '../catalog/FilterTabs'
import ProductCard from '../catalog/ProductCard'
import { FILTERS } from '../../data/site'
import { useCatalog } from '../../lib/catalog'
import { searchProducts } from '../../lib/search'
import useInView from '../../hooks/useInView'
import { whatsappLink } from '../../lib/whatsapp'
import './Catalog.css'

export default function Catalog({ query = '', onClearQuery, onOpen }) {
  const { products: PRODUCTS } = useCatalog()
  // Si hay productos marcados como destacados, el catálogo abre mostrando solo esos; "Todos" muestra todo.
  const hasFeatured = PRODUCTS.some((p) => p.featured)
  const [picked, setFilter] = useState(null)
  const filter = picked ?? (hasFeatured ? 'destacados' : 'todos')
  const options = hasFeatured ? [{ key: 'destacados', label: 'Destacados' }, ...FILTERS] : FILTERS
  const byType = filter === 'todos' ? PRODUCTS : filter === 'destacados' ? PRODUCTS.filter((p) => p.featured) : PRODUCTS.filter((p) => p.type === filter)
  // Al buscar se busca en todo el catálogo, no solo en los destacados.
  const visible = searchProducts(query, query ? PRODUCTS : byType)
  const [gridRef, seen] = useInView(0)

  return (
    <Section id="catalogo">
      <SectionHeading eyebrow="Catálogo" title="Selección destacada." />
      <div className="catalog__tabs">
        <FilterTabs options={options} value={filter} onChange={setFilter} />
      </div>

      {query && (
        <p className="catalog__query">
          Resultados para <strong>"{query}"</strong>
          <button type="button" onClick={onClearQuery}>Quitar búsqueda</button>
        </p>
      )}

      <div className="catalog__body" ref={gridRef} data-visible={seen ? '' : undefined}>
      {visible.length > 0 ? (
        <div className="catalog__grid">
          {visible.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} onOpen={onOpen} />
          ))}
        </div>
      ) : (
        <div className="catalog__empty">
          <p>{PRODUCTS.length === 0 ? 'Pronto tendremos productos aquí. Escríbenos y te asesoramos.' : 'No encontramos productos con esa búsqueda.'}</p>
          <Button variant="ghost" className="btn--attn" href={whatsappLink(`Hola, estoy buscando: ${query}`)} external>
            Preguntar por WhatsApp
          </Button>
        </div>
      )}
      </div>

    </Section>
  )
}
