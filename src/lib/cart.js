import { getCatalog } from './catalog'

export const money = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })

// Producto tal como entra a la bolsa: con tamaño elegido y precio. Si no se indica tamaño, usa el más grande.
export function cartProduct(product, size) {
  const sizes = getCatalog().details[product.id]?.sizes ?? []
  const chosen = size ?? sizes[sizes.length - 1]
  if (!chosen) return product
  const multi = sizes.length > 1
  return {
    ...product,
    id: `${product.id}-${chosen.label}`,
    name: multi ? `${product.name} (${chosen.label})` : product.name,
    price: chosen.price,
  }
}

export const lineTotal = (item) => (item.product.price ?? 0) * item.qty
