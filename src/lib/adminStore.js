// Datos del panel de administración (/admin) y de la tienda.
// - Con las claves de Supabase en .env: todo va a la base de datos (tablas "lattafa_*") y las fotos al Storage.
// - Sin claves: MODO DE PRUEBA, todo se guarda en este navegador (IndexedDB) y solo lo ve quien lo crea.
// El panel y la tienda usan siempre las mismas funciones; este archivo decide dónde se guarda.
import { PRODUCTS, MEGA_MENU, MEGA_FEATURED } from '../data/site'
import { DETAILS } from '../data/details'
import { getClient, hasBackend } from './supabase'

export const isLocal = !hasBackend

const BUCKET = 'lattafa'
const T = { cats: 'lattafa_categories', prods: 'lattafa_products', sets: 'lattafa_settings' }

// ---------- Modo de prueba (IndexedDB) ----------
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

const empty = () => ({ categories: [], products: [], seq: 0, settings: {} })
const write = (db) => tx('readwrite', (s) => s.put(db, KEY))
const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`)
const readLocal = async () => ({ ...empty(), ...(await tx('readonly', (s) => s.get(KEY))) })

// ---------- Formas comunes ----------
export const blankProduct = (type = 'perfume') => ({
  type, name: '', note: '', tag: '', keywords: '', categories: [], photo: '', photos: [],
  sizes: [{ label: type === 'perfume' ? '100 ML' : 'Único', price: '' }],
  description: '', specs: [], accords: [], active: true, featured: false,
  discount_percent: '', offer_ends_at: '',
  bottle: { enabled: false, photos: { front: '', back: '', left: '', right: '', top: '', bottom: '' }, outlines: {} },
  model3d: { enabled: false, front: '', faces: { back: '', left: '', right: '', top: '', bottom: '' }, depth: 0.7, color: '#c9a227' },
})

// Los productos y categorías que hoy están escritos en el código (para cargarlos al panel la primera vez).
function staticRows() {
  const categories = []
  MEGA_MENU.forEach((g, gi) =>
    g.items.forEach((it, i) => categories.push({ name: it.label, type: gi === 0 ? 'perfume' : 'reloj', query: it.query, sort: gi * 100 + i, active: true })),
  )
  const products = PRODUCTS.map((p) => {
    const d = DETAILS[p.id] ?? {}
    const m = d.model3d
    const base = blankProduct(p.type)
    return {
      ...base,
      type: p.type, name: p.name, note: p.note ?? '', tag: p.tag ?? '', keywords: p.keywords ?? '', photo: p.photo ?? '',
      photos: (d.photos ?? []).filter((x) => x !== p.photo),
      sizes: (d.sizes ?? []).map((s) => ({ label: s.label, price: s.price })),
      description: (d.description ?? []).join('\n'), specs: d.specs ?? [], accords: d.accords ?? [],
      featured: MEGA_FEATURED.includes(p.id),
      model3d: m ? { ...base.model3d, enabled: true, front: m.front ?? '', faces: { ...base.model3d.faces, ...(m.faces ?? {}) }, depth: m.depth ?? 0.7, color: m.color ?? '#c9a227' } : base.model3d,
      _id: p.id,
    }
  })
  return { categories, products }
}

// Lo que la base acepta: sin id ni fecha, y con valores vacíos convertidos a null donde la columna no es texto.
const toRow = (row) => {
  const { id, created_at, _id, ...rest } = row
  void id; void created_at; void _id
  const out = Object.fromEntries(Object.entries(rest).filter(([, v]) => v !== undefined))
  if ('discount_percent' in out) out.discount_percent = Number(out.discount_percent) > 0 ? Math.min(90, Math.round(Number(out.discount_percent))) : null
  if ('offer_ends_at' in out) out.offer_ends_at = out.offer_ends_at || null
  return out
}

// ---------- Lectura ----------
export async function loadRaw() {
  if (isLocal) return readLocal()
  const sb = await getClient()
  const [cats, prods, sets] = await Promise.all([
    sb.from(T.cats).select('*').order('sort').order('name'),
    sb.from(T.prods).select('*').order('created_at', { ascending: true }),
    sb.from(T.sets).select('key, value'),
  ])
  if (cats.error) throw cats.error
  if (prods.error) throw prods.error
  // Si la tabla de ajustes todavía no existe (falta correr el SQL nuevo), se sigue sin ella.
  const settings = Object.fromEntries((sets.error ? [] : sets.data).map((r) => [r.key, r.value]))
  return { categories: cats.data, products: prods.data, settings, settingsMissing: Boolean(sets.error) }
}

// ---------- Ajustes del sitio (por ejemplo las fotos de las dos tarjetas de la portada) ----------
export async function saveSetting(key, value) {
  if (isLocal) {
    const db = await readLocal()
    db.settings = { ...db.settings, [key]: value }
    return write(db)
  }
  const sb = await getClient()
  const { error } = await sb.from(T.sets).upsert({ key, value })
  if (error) throw error
}

// Borra todo lo del modo de prueba (con Supabase no se usa: los datos reales se borran desde el panel o la base).
export async function clearAll() {
  if (!isLocal) throw new Error('Con la base de datos conectada esto no se hace desde aquí.')
  await tx('readwrite', (s) => s.delete(KEY))
}

// ---------- Categorías ----------
// { id, name, type: 'perfume' | 'reloj', query, sort, active }
export async function saveCategory(row) {
  if (isLocal) {
    const db = await readLocal()
    if (row.id) {
      const old = db.categories.find((c) => c.id === row.id)
      db.categories = db.categories.map((c) => (c.id === row.id ? { ...c, ...row } : c))
      if (old && old.name !== row.name) {
        db.products = db.products.map((p) => ({ ...p, categories: (p.categories || []).map((n) => (n === old.name ? row.name : n)) }))
      }
    } else {
      db.categories.push({ sort: db.categories.length, active: true, query: '', ...row, id: uuid() })
    }
    return write(db)
  }
  const sb = await getClient()
  if (row.id) {
    const { data: old } = await sb.from(T.cats).select('name').eq('id', row.id).maybeSingle()
    const { error } = await sb.from(T.cats).update(toRow(row)).eq('id', row.id)
    if (error) throw error
    // Si cambia el nombre, los productos que la usaban la siguen usando
    if (old && old.name !== row.name) await renameInProducts(sb, old.name, row.name)
  } else {
    const { error } = await sb.from(T.cats).insert(toRow(row))
    if (error) throw error
  }
}

// Cambia (o quita, si "to" es null) el nombre de una categoría dentro de los productos que la tienen marcada.
async function renameInProducts(sb, from, to) {
  const { data, error } = await sb.from(T.prods).select('id, categories').contains('categories', [from])
  if (error) throw error
  for (const p of data) {
    const next = (p.categories || []).map((n) => (n === from ? to : n)).filter(Boolean)
    const { error: e } = await sb.from(T.prods).update({ categories: next }).eq('id', p.id)
    if (e) throw e
  }
}

export async function deleteCategory(id) {
  if (isLocal) {
    const db = await readLocal()
    const old = db.categories.find((c) => c.id === id)
    db.categories = db.categories.filter((c) => c.id !== id)
    if (old) db.products = db.products.map((p) => ({ ...p, categories: (p.categories || []).filter((n) => n !== old.name) }))
    return write(db)
  }
  const sb = await getClient()
  const { data: old } = await sb.from(T.cats).select('name').eq('id', id).maybeSingle()
  const { error } = await sb.from(T.cats).delete().eq('id', id)
  if (error) throw error
  if (old) await renameInProducts(sb, old.name, null)
}

// ---------- Productos ----------
export async function saveProduct(row) {
  if (isLocal) {
    const db = await readLocal()
    if (row.id) db.products = db.products.map((p) => (p.id === row.id ? { ...p, ...row } : p))
    else {
      db.seq += 1
      db.products.push({ ...blankProduct(row.type), ...row, id: db.seq })
    }
    return write(db)
  }
  const sb = await getClient()
  const { error } = row.id
    ? await sb.from(T.prods).update(toRow(row)).eq('id', row.id)
    : await sb.from(T.prods).insert(toRow({ ...blankProduct(row.type), ...row }))
  if (error) throw error
}

export async function deleteProduct(id) {
  if (isLocal) {
    const db = await readLocal()
    db.products = db.products.filter((p) => p.id !== id)
    return write(db)
  }
  const sb = await getClient()
  const { error } = await sb.from(T.prods).delete().eq('id', id)
  if (error) throw error
}

// Copia los productos y categorías del código al panel, para poder editarlos desde aquí.
export async function seedFromStatic() {
  const { categories, products } = staticRows()
  if (isLocal) {
    const db = await readLocal()
    if (!db.categories.length) categories.forEach((c) => db.categories.push({ ...c, id: uuid() }))
    if (!db.products.length) {
      products.forEach((p) => db.products.push({ ...p, id: p._id }))
      db.seq = Math.max(0, ...db.products.map((p) => p.id))
    }
    return write(db)
  }
  const sb = await getClient()
  const [c, p] = await Promise.all([sb.from(T.cats).select('id', { count: 'exact', head: true }), sb.from(T.prods).select('id', { count: 'exact', head: true })])
  if (c.error) throw c.error
  if (p.error) throw p.error
  if (!c.count) {
    const { error } = await sb.from(T.cats).insert(categories.map(toRow))
    if (error) throw error
  }
  if (!p.count) {
    const { error } = await sb.from(T.prods).insert(products.map(toRow))
    if (error) throw error
  }
}

// ---------- Fotos ----------
// Se reduce a 1400 px para que la tienda cargue rápido. PNG y WebP conservan la transparencia. Devuelve una imagen en base64.
export async function uploadImage(file) {
  let bitmap
  try {
    bitmap = await createImageBitmap(file)
  } catch (err) {
    // Fotos de iPhone (HEIC/HEIF): el navegador no las abre, se convierten a JPG primero.
    try {
      const { default: heic2any } = await import('heic2any')
      const out = await heic2any({ blob: file, toType: 'image/jpeg', quality: 0.92 })
      bitmap = await createImageBitmap(Array.isArray(out) ? out[0] : out)
      file = new File([], 'foto.jpg', { type: 'image/jpeg' })
    } catch {
      throw new Error(`no se pudo leer la foto (${err.message || 'formato no compatible'}). Conviértela a JPG o PNG.`)
    }
  }
  const scale = Math.min(1, 1400 / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  const type = file.type === 'image/png' ? 'image/png' : file.type === 'image/webp' ? 'image/webp' : 'image/jpeg'
  return canvas.toDataURL(type, 0.9)
}

// Deja la foto lista para guardarse con el producto. En modo de prueba se queda en el navegador;
// con Supabase se sube al Storage y se guarda solo su dirección (así la base no se llena de imágenes).
export async function persistImage(url) {
  if (isLocal || !url || !url.startsWith('data:')) return url
  const sb = await getClient()
  const blob = await (await fetch(url)).blob()
  const ext = blob.type === 'image/png' ? 'png' : blob.type === 'image/webp' ? 'webp' : 'jpg'
  const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
  const { error } = await sb.storage.from(BUCKET).upload(path, blob, { contentType: blob.type, cacheControl: '31536000' })
  if (error) throw error
  return sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl
}

// ---------- Usuarios (solo con Supabase) ----------
export async function getSession() {
  const sb = await getClient()
  return sb ? (await sb.auth.getSession()).data.session : null
}

export async function onAuthChange(cb) {
  const sb = await getClient()
  if (!sb) return () => {}
  const { data } = sb.auth.onAuthStateChange((_e, session) => cb(session))
  return () => data.subscription.unsubscribe()
}

export async function signIn(email, password) {
  const sb = await getClient()
  const { error } = await sb.auth.signInWithPassword({ email, password })
  if (error) throw error
}

export async function signOut() {
  const sb = await getClient()
  if (sb) await sb.auth.signOut()
}

// ¿La cuenta que inició sesión es administradora? (tabla lattafa_admins)
export async function checkAdmin() {
  const sb = await getClient()
  if (!sb) return true
  const { data, error } = await sb.rpc('lattafa_is_admin')
  return !error && data === true
}
