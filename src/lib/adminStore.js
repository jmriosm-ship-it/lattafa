// Datos del panel de administración (/admin).
// MODO DE PRUEBA: todo se guarda en este navegador (IndexedDB), así que lo ve solo quien lo crea.
// Cuando se conecte Supabase (cuando esté el dominio), solo hay que reemplazar las funciones de este
// archivo por llamadas a la base de datos; el panel y la tienda no cambian.
import { PRODUCTS, MEGA_MENU, MEGA_FEATURED } from '../data/site'
import { DETAILS } from '../data/details'

const DB_NAME = 'lattafa-admin'
const STORE = 'kv'
const KEY = 'db'

const open = () =>
  new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1)
    req.onupgradeneeded = () => req.result.createObjectStore(STORE)
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })

async function tx(mode, fn) {
  const db = await open()
  return new Promise((resolve, reject) => {
    const t = db.transaction(STORE, mode)
    const req = fn(t.objectStore(STORE))
    t.oncomplete = () => {
      db.close()
      resolve(req?.result)
    }
    t.onerror = () => reject(t.error)
    t.onabort = () => reject(t.error)
  })
}

const empty = () => ({ categories: [], products: [], seq: 0 })
const write = (db) => tx('readwrite', (s) => s.put(db, KEY))
const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`)

export async function loadRaw() {
  return { ...empty(), ...(await tx('readonly', (s) => s.get(KEY))) }
}

export async function clearAll() {
  await tx('readwrite', (s) => s.delete(KEY))
}

// ---------- Categorías ----------
// { id, name, type: 'perfume' | 'reloj', query, sort, active }
export async function saveCategory(row) {
  const db = await loadRaw()
  if (row.id) {
    const old = db.categories.find((c) => c.id === row.id)
    db.categories = db.categories.map((c) => (c.id === row.id ? { ...c, ...row } : c))
    // Si cambia el nombre, los productos que la usaban la siguen usando
    if (old && old.name !== row.name) {
      db.products = db.products.map((p) => ({ ...p, categories: (p.categories || []).map((n) => (n === old.name ? row.name : n)) }))
    }
  } else {
    db.categories.push({ sort: db.categories.length, active: true, query: '', ...row, id: uuid() })
  }
  await write(db)
}

export async function deleteCategory(id) {
  const db = await loadRaw()
  const old = db.categories.find((c) => c.id === id)
  db.categories = db.categories.filter((c) => c.id !== id)
  if (old) db.products = db.products.map((p) => ({ ...p, categories: (p.categories || []).filter((n) => n !== old.name) }))
  await write(db)
}

// ---------- Productos ----------
export const blankProduct = (type = 'perfume') => ({
  type, name: '', note: '', tag: '', keywords: '', categories: [], photo: '', photos: [],
  sizes: [{ label: type === 'perfume' ? '100 ML' : 'Único', price: '' }],
  description: '', specs: [], accords: [], active: true, featured: false,
  discount_percent: '', offer_ends_at: '',
  bottle: { enabled: false, photos: { front: '', back: '', left: '', right: '', top: '', bottom: '' }, outlines: {} },
  model3d: { enabled: false, front: '', faces: { back: '', left: '', right: '', top: '', bottom: '' }, depth: 0.7, color: '#c9a227' },
})

export async function saveProduct(row) {
  const db = await loadRaw()
  if (row.id) db.products = db.products.map((p) => (p.id === row.id ? { ...p, ...row } : p))
  else {
    db.seq += 1
    db.products.push({ ...blankProduct(row.type), ...row, id: db.seq })
  }
  await write(db)
}

export async function deleteProduct(id) {
  const db = await loadRaw()
  db.products = db.products.filter((p) => p.id !== id)
  await write(db)
}

// Copia los productos y categorías que hoy están escritos en el código, para poder editarlos desde el panel.
export async function seedFromStatic() {
  const db = await loadRaw()
  if (!db.categories.length) {
    MEGA_MENU.forEach((g, gi) =>
      g.items.forEach((it, i) => db.categories.push({ id: uuid(), name: it.label, type: gi === 0 ? 'perfume' : 'reloj', query: it.query, sort: gi * 100 + i, active: true })),
    )
  }
  if (!db.products.length) {
    for (const p of PRODUCTS) {
      const d = DETAILS[p.id] ?? {}
      const m = d.model3d
      const base = blankProduct(p.type)
      db.products.push({
        ...base,
        id: p.id, type: p.type, name: p.name, note: p.note ?? '', tag: p.tag ?? '', keywords: p.keywords ?? '', photo: p.photo ?? '',
        photos: (d.photos ?? []).filter((x) => x !== p.photo),
        sizes: (d.sizes ?? []).map((s) => ({ label: s.label, price: s.price })),
        description: (d.description ?? []).join('\n'), specs: d.specs ?? [], accords: d.accords ?? [],
        featured: MEGA_FEATURED.includes(p.id),
        model3d: m ? { ...base.model3d, enabled: true, front: m.front ?? '', faces: { ...base.model3d.faces, ...(m.faces ?? {}) }, depth: m.depth ?? 0.7, color: m.color ?? '#c9a227' } : base.model3d,
      })
    }
    db.seq = Math.max(0, ...db.products.map((p) => p.id))
  }
  await write(db)
}

// ---------- Fotos ----------
// Se reduce a 1400 px para que la tienda cargue rápido. PNG y WebP conservan la transparencia.
export async function uploadImage(file) {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, 1400 / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  const type = file.type === 'image/png' ? 'image/png' : file.type === 'image/webp' ? 'image/webp' : 'image/jpeg'
  return canvas.toDataURL(type, 0.9)
}
