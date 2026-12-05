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
  const [filter, setFilter] = useState('todos')
  const byType = filter === 'todos' ? PRODUCTS : PRODUCTS.filter((p) => p.type === filter)
  const visible = searchProducts(query, byType)
  const [gridRef, seen] = useInView()

  return (
    <Section id="catalogo">
      <SectionHeading eyebrow="Catálogo" title="Selección destacada." />
      <div className="catalog__tabs">
        <FilterTabs options={FILTERS} value={filter} onChange={setFilter} />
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
          <p>No encontramos productos con esa búsqueda.</p>
          <Button variant="ghost" className="btn--attn" href={whatsappLink(`Hola, estoy buscando: ${query}`)} external>
            Preguntar por WhatsApp
          </Button>
        </div>
      )}
      </div>

      <p className="catalog__note">
        Imágenes y precios de ejemplo: se reemplazan con las fotos reales del inventario.
      </p>
    </Section>
  )
}
