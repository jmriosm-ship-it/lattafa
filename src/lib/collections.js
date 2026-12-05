import { getCatalog } from './catalog'
import { normalize } from './search'

// Busca la categoría del menú que corresponde a una consulta (ej. 'perfume hombre').
export function findCategory(query) {
  const q = normalize(query)
  for (const group of getCatalog().menu) {
    const item = group.items.find((i) => normalize(i.query) === q)
    if (item) return { group, item }
  }
  return null
}
