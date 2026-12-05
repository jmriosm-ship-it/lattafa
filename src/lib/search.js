import { getCatalog } from './catalog'

const TYPE_LABEL = { perfume: 'perfume perfumes fragancia', reloj: 'reloj relojes relojeria' }

// Quita tildes y mayúsculas para comparar.
export const normalize = (s) =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim()

export function searchProducts(query, list = getCatalog().products) {
  const terms = normalize(query).split(/\s+/).filter(Boolean)
  if (!terms.length) return list
  return list.filter((p) => {
    const hay = normalize(`${p.name} ${p.note} ${p.tag} ${p.keywords ?? ''} ${TYPE_LABEL[p.type]}`)
    return terms.every((t) => hay.includes(t))
  })
}
