import { useSyncExternalStore } from 'react'
import { PRODUCTS, MEGA_MENU, MEGA_FEATURED } from '../data/site'
import { DETAILS } from '../data/details'
import { loadRaw } from './adminStore'

// Catálogo que usa toda la tienda. Si en el panel (/admin) hay productos, se usan esos;
// si no, los que están escritos en src/data/site.js y src/data/details.js.
// Es un almacén simple: las funciones normales usan getCatalog() y los componentes useCatalog().

const roundPrice = (n) => Math.round(n / 1000) * 1000

// Descuento vigente: sin fecha de fin, o con fecha todavía por llegar.
export function activeDiscount(row) {
  const d = Number(row.discount_percent) || 0
  if (!d) return 0
  if (row.offer_ends_at && new Date(row.offer_ends_at).getTime() <= Date.now()) return 0
  return d
}

function fromStatic() {
  return {
    source: 'static',
    portals: {},
    products: PRODUCTS,
    details: DETAILS,
    menu: MEGA_MENU,
    featured: MEGA_FEATURED.map((id) => PRODUCTS.find((p) => p.id === id)).filter(Boolean),
  }
}

function model3dOf(row) {
  const m = row.model3d
  if (!m?.enabled) return undefined
  const front = m.front || row.photo
  if (!front) return undefined
  if (row.type === 'reloj' && m.shape !== 'box') return { mode: 'watch', front, faces: { back: m.faces?.back || undefined }, color: m.color || '#c9a227' }
  const faces = Object.fromEntries(Object.entries(m.faces ?? {}).filter(([, v]) => v))
  return { mode: 'box', front, faces, depth: Number(m.depth) || 0.7 }
}

// 3D por contorno: frasco (perfumes) o reloj. Se arma con la silueta del frente y la de un costado, más las fotos de cada vista.
function bottle3dOf(row) {
  const b = row.bottle
  const ph = b?.photos ?? {}
  if (!b?.enabled || !ph.front) return undefined
  const watch = row.type === 'reloj'
  const faces = Object.fromEntries(['back', 'left', 'right', 'top', 'bottom'].filter((k) => ph[k]).map((k) => [k, ph[k]]))
  return { mode: 'bottle', front: ph.front, faces, outlines: b.outlines ?? {}, label: watch ? 'Reloj 3D' : 'Frasco 3D', thing: watch ? 'el reloj' : 'el frasco' }
}

function fromRaw(raw) {
  const details = {}
  const products = raw.products
    .filter((r) => r.active !== false)
    .map((r) => {
      const pct = activeDiscount(r)
      const sizes = (r.sizes ?? [])
        .filter((s) => s.label && Number(s.price) > 0)
        .map((s) => {
          const price = Number(s.price)
          return pct ? { label: s.label, price: roundPrice(price * (1 - pct / 100)), was: price } : { label: s.label, price }
        })
      const paragraphs = String(r.description ?? '').split(/\n+/).map((t) => t.trim()).filter(Boolean)
      const extra = r.photos ?? []
      details[r.id] = {
        accords: r.accords ?? [],
        sizes,
        description: paragraphs.length ? paragraphs : [r.note || r.name],
        specs: (r.specs ?? []).filter(([k, v]) => k && v),
        photos: extra.length ? [r.photo, ...extra].filter(Boolean) : undefined,
        // En relojes, el 3D por contorno reemplaza al rápido (carátula y atrás)
        model3d: r.type === 'reloj' && bottle3dOf(r) ? undefined : model3dOf(r),
        bottle3d: bottle3dOf(r),
        discount: pct,
      }
      return {
        id: r.id, type: r.type, name: r.name, note: r.note ?? '', tag: r.tag ?? '', photo: r.photo || '', featured: Boolean(r.featured),
        keywords: [r.keywords, ...(r.categories ?? [])].filter(Boolean).join(' '), discount: pct,
      }
    })

  const cats = raw.categories.filter((c) => c.active !== false).sort((a, b) => a.sort - b.sort)
  const group = (title, type) => ({ title, items: cats.filter((c) => c.type === type).map((c) => ({ label: c.name, query: c.query || c.name })) })
  const menu = raw.categories.length ? [group('Perfumes', 'perfume'), group('Relojería', 'reloj')] : MEGA_MENU

  const flagged = products.filter((p) => raw.products.find((r) => r.id === p.id)?.featured)
  const featured = (flagged.length ? flagged : products).slice(0, 2)
  return { source: 'panel', products, details, menu, featured }
}

let current = fromStatic()
const listeners = new Set()

export const getCatalog = () => current
const subscribe = (fn) => {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
export const useCatalog = () => useSyncExternalStore(subscribe, getCatalog)

// Lee lo que hay en el panel. Si no hay productos (o el navegador no deja leerlo), queda lo del código.
export async function loadCatalog() {
  try {
    const raw = await loadRaw()
    current = { ...(raw.products.some((p) => p.active !== false) ? fromRaw(raw) : fromStatic()), portals: raw.settings?.portals ?? {} }
  } catch {
    current = fromStatic()
  }
  listeners.forEach((fn) => fn())
}
