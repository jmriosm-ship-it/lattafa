import { useEffect, useMemo, useRef, useState } from 'react'
import * as store from '../lib/adminStore'
import { loadCatalog } from '../lib/catalog'
import { imgUrl } from '../lib/supabase'
import Cropper from './Cropper'
import ShapeCropper from './ShapeCropper'
import './Admin.css'

// Panel de administración (/admin): productos, categorías y ofertas.
// Con Supabase conectado pide correo y contraseña de un administrador y todo queda para todos.
// Sin Supabase (modo de prueba) lo que se cree aquí se guarda solo en este navegador.

const money = (n) => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(Number(n) || 0)
const TYPES = { perfume: 'Perfume', reloj: 'Reloj' }
const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
const toInput = (iso) => {
  if (!iso) return ''
  const d = new Date(iso)
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`
}
const expired = (iso) => Boolean(iso) && new Date(iso).getTime() <= Date.now()
const inHours = (h) => new Date(Date.now() + h * 3600 * 1000).toISOString()
const fmtDate = (iso) => new Date(iso).toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' })
const firstPrice = (p) => (p.sizes ?? []).map((s) => Number(s.price)).find((n) => n > 0) ?? 0

export default function Admin() {
  const [session, setSession] = useState(store.isLocal ? null : undefined) // undefined = comprobando
  const [checked, setChecked] = useState(null) // { id, ok }: resultado de "¿es administrador?" para esa cuenta

  useEffect(() => {
    if (store.isLocal) return undefined
    let off = () => {}
    store.getSession().then(setSession)
    store.onAuthChange(setSession).then((fn) => { off = fn })
    return () => off()
  }, [])

  useEffect(() => {
    if (store.isLocal || !session) return
    const id = session.user.id
    store.checkAdmin().then((ok) => setChecked({ id, ok }))
  }, [session])

  if (store.isLocal) return <Panel />
  if (session === undefined) return <Shell><p>Cargando…</p></Shell>
  if (!session) return <Shell><Login /></Shell>
  if (checked?.id !== session.user.id) return <Shell><p>Comprobando permisos…</p></Shell>
  if (!checked.ok) {
    return (
      <Shell>
        <p className="adm__error">Esta cuenta ({session.user.email}) no tiene permiso de administrador.</p>
        <button type="button" className="adm__btn" onClick={store.signOut}>Salir</button>
      </Shell>
    )
  }
  return <Panel />
}

function Shell({ children }) {
  return <main className="adm"><div className="adm__in">{children}</div></main>
}

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await store.signIn(email.trim(), password)
    } catch {
      setError('Correo o contraseña incorrectos.')
    } finally {
      setBusy(false)
    }
  }
  return (
    <form className="adm__login" onSubmit={submit}>
      <h1>Panel de administración</h1>
      <label>Correo<input type="email" required autoFocus value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" /></label>
      <label>Contraseña<input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" /></label>
      {error && <p className="adm__error" role="alert">{error}</p>}
      <button className="adm__btn adm__btn--solid" disabled={busy}>{busy ? 'Entrando…' : 'Entrar'}</button>
    </form>
  )
}

function Panel() {
  const [data, setData] = useState({ categories: [], products: [] })
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('productos')
  const [editing, setEditing] = useState(null) // { kind: 'product' | 'category', data }
  const [msg, setMsg] = useState('')
  const [q, setQ] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [bulk, setBulk] = useState({ type: 'perfume', busy: false })
  const bulkRef = useRef(null)
  const [picked, setPicked] = useState([]) // productos marcados (para borrar o poner categoría)
  const [catPick, setCatPick] = useState('')

  const reload = async () => {
    setData(await store.loadRaw())
    await loadCatalog()
  }
  useEffect(() => {
    let off = false
    store.loadRaw()
      .then((d) => !off && setData(d))
      .catch(() => !off && setMsg(store.isLocal ? 'No se pudo leer lo guardado en este navegador.' : 'No se pudo leer la base de datos. Revisa la conexión.'))
      .finally(() => !off && setLoading(false))
    return () => { off = true }
  }, [])

  const cats = useMemo(() => [...data.categories].sort((a, b) => a.sort - b.sort), [data.categories])
  const done = async (text) => {
    setEditing(null)
    setMsg(text)
    await reload()
  }
  const attempt = async (fn, ok) => {
    try {
      await fn()
      await done(ok)
    } catch (e) {
      setMsg(`No se pudo guardar: ${e.message || 'error desconocido'}`)
    }
  }

  const seed = () => window.confirm('Esto copia al panel los productos y categorías que hoy tiene la tienda, para que puedas editarlos. ¿Continuar?') && attempt(store.seedFromStatic, 'Productos cargados')
  const clearAll = () => window.confirm('¿Borrar TODO lo del panel (productos, categorías y ofertas)? La tienda vuelve a mostrar el catálogo original.') && attempt(store.clearAll, 'Datos de prueba borrados')
  // Subida masiva de fotos: el nombre de cada archivo es el nombre del producto (ej. "9-pm-night-out.jpg" → "9 Pm Night Out").
  // Si ya existe un producto con ese nombre se le pone la foto; si no, se crea uno nuevo. Varias fotos del mismo producto:
  // "9pm-1.jpg", "9pm-2.jpg" (la primera es la portada y las demás van a "otras fotos").
  const slugOf = (t) => String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  const bulkPhotos = async (e) => {
    const files = [...(e.target.files || [])].sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }))
    e.target.value = ''
    if (!files.length) return
    setBulk((b) => ({ ...b, busy: true }))
    setMsg('')
    try {
      const groups = new Map()
      for (const f of files) {
        const stem = f.name.replace(/\.[^.]+$/, '')
        const base = (bulk.group ? stem.replace(/[\s_-]*\(?\d+\)?$/, '') : stem) || stem
        const key = slugOf(base)
        if (!groups.has(key)) groups.set(key, { name: base.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim().replace(/\b\p{L}/gu, (c) => c.toUpperCase()), files: [] })
        groups.get(key).files.push(f)
      }
      const existing = new Map(data.products.map((p) => [slugOf(p.name), p]))
      let created = 0
      let updated = 0
      let n = 0
      const failed = []
      for (const [key, g] of groups) {
        try {
          const urls = []
          for (const f of g.files) {
            n += 1
            setMsg(`Subiendo fotos… ${n} de ${files.length}`)
            urls.push(await store.persistImage(await store.uploadImage(f)))
          }
          const old = existing.get(key)
          if (old) {
            const all = [old.photo, ...(old.photos ?? []), ...urls].filter(Boolean)
            await store.saveProduct({ id: old.id, photo: all[0], photos: all.slice(1) })
            updated += 1
          } else {
            await store.saveProduct({ ...store.blankProduct(bulk.type), type: bulk.type, name: g.name, photo: urls[0], photos: urls.slice(1) })
            created += 1
          }
        } catch (err) {
          failed.push(`${g.name} (${err.message || 'error'})`)
        }
      }
      await done(`Listo: ${created} productos nuevos y ${updated} actualizados.${created ? ' Ahora entra a cada uno para ponerle precio y descripción.' : ''}${failed.length ? ` Fallaron ${failed.length}: ${failed.slice(0, 3).join(' · ')}` : ''}`)
    } catch (err) {
      setMsg(`No se pudieron subir las fotos: ${err.message || 'error'}`)
    } finally {
      setBulk((b) => ({ ...b, busy: false }))
    }
  }

  // Pone (o quita) una categoría a todos los productos marcados, sin entrar a cada uno.
  const categorizeMany = (add) => attempt(async () => {
    const list = data.products.filter((x) => picked.includes(x.id))
    for (const [i, p] of list.entries()) {
      setMsg(`Guardando… ${i + 1} de ${list.length}`)
      const cur = p.categories ?? []
      const next = add ? [...new Set([...cur, catPick])] : cur.filter((n) => n !== catPick)
      await store.saveProduct({ id: p.id, categories: next })
    }
  }, `${add ? 'Agregados a' : 'Quitados de'} “${catPick}”: ${picked.length} productos`)
  // Marca o desmarca como destacados a todos los productos seleccionados.
  const featureMany = (on) => attempt(async () => {
    const list = data.products.filter((x) => picked.includes(x.id))
    for (const [i, p] of list.entries()) {
      setMsg(`Guardando… ${i + 1} de ${list.length}`)
      await store.saveProduct({ id: p.id, featured: on })
    }
  }, `${picked.length} productos ${on ? 'marcados como destacados' : 'ya no son destacados'}`)
  const removeMany = () => window.confirm(`¿Borrar ${picked.length} productos para siempre? No se puede deshacer.`) && attempt(async () => {
    for (const id of picked) await store.deleteProduct(id)
    setPicked([])
  }, `${picked.length} productos borrados`)
  const removeProduct = (p) => window.confirm(`¿Borrar "${p.name}" para siempre?`) && attempt(() => store.deleteProduct(p.id), 'Producto borrado')
  const removeCategory = (c) => window.confirm(`¿Borrar la categoría "${c.name}"? Los productos no se borran.`) && attempt(() => store.deleteCategory(c.id), 'Categoría borrada')
  const setOffer = (p, patch) => attempt(() => store.saveProduct({ id: p.id, ...patch }), patch.discount_percent ? 'Oferta guardada' : 'Quitado de las ofertas')

  const setOffers = (list, patch) => attempt(async () => { for (const p of list) await store.saveProduct({ id: p.id, ...patch }) }, list.length === 1 ? 'Oferta guardada' : `Oferta guardada en ${list.length} productos`)

  const newProduct = (type = 'perfume') => setEditing({ kind: 'product', data: store.blankProduct(type) })
  const editProduct = (p) => setEditing({ kind: 'product', data: { ...store.blankProduct(p.type), ...p, bottle: { ...store.blankProduct(p.type).bottle, ...p.bottle }, model3d: { ...store.blankProduct(p.type).model3d, ...p.model3d, faces: { ...store.blankProduct(p.type).model3d.faces, ...p.model3d?.faces } } } })
  const newCategory = () => setEditing({ kind: 'category', data: { name: '', type: 'perfume', query: '', sort: data.categories.length, active: true } })

  const shown = data.products.filter((p) => (!typeFilter || p.type === typeFilter) && (!q.trim() || norm(p.name).includes(norm(q.trim()))))
  const inOffer = data.products.filter((p) => Number(p.discount_percent) > 0)

  return (
    <main className="adm">
      <div className="adm__in">
        <header className="adm__top">
          <h1>Panel de administración</h1>
          <span>
            <a href="/" className="adm__link">Ver la tienda</a>
            {!store.isLocal && <button type="button" className="adm__link adm__link--out" onClick={store.signOut}>Salir</button>}
          </span>
        </header>

        {editing?.kind === 'product' && <ProductForm initial={editing.data} cats={cats} onSaved={() => done('Producto guardado')} onCancel={() => setEditing(null)} />}
        {editing?.kind === 'category' && <CategoryForm initial={editing.data} onSaved={() => done('Categoría guardada')} onCancel={() => setEditing(null)} />}

        {!editing && (
          <>
            {store.isLocal && (
              <p className="adm__note">
              <b>Modo de prueba.</b> Lo que cambies aquí se guarda solo en este navegador; los clientes todavía no lo ven. Cuando se conecte la base de datos, quedará para todos.{' '}
              <button type="button" className="adm__link" onClick={clearAll}>Borrar los datos de prueba</button>
            </p>
            )}
            {msg && <p className="adm__ok" role="status">{msg}</p>}

            <nav className="adm__tabs">
              {[['productos', `Productos (${data.products.length})`], ['categorias', `Categorías (${data.categories.length})`], ['ofertas', `Ofertas (${inOffer.length})`], ['portada', 'Portada']].map(([k, label]) => (
                <button key={k} type="button" className={tab === k ? 'on' : ''} onClick={() => { setTab(k); setMsg('') }}>{label}</button>
              ))}
            </nav>

            {loading && <p>Cargando…</p>}

            {!loading && tab === 'productos' && (
              <>
                <div className="adm__bar">
                  <button type="button" className="adm__btn adm__btn--solid" onClick={() => newProduct('perfume')}>+ Nuevo perfume</button>
                  <button type="button" className="adm__btn adm__btn--solid" onClick={() => newProduct('reloj')}>+ Nuevo reloj</button>
                </div>
                <div className="adm__box">
                  <b>Subir muchas fotos de una vez</b>
                  <p className="adm__help">
                    Cada foto crea un producto con el <b>nombre del archivo</b> (por ejemplo <code>badee-al-oud.jpg</code> → “Badee Al Oud”).
                    Si ya existe un producto con ese nombre, la foto se le agrega. Después entras a cada uno para poner precio y descripción.
                  </p>
                  <label className="adm__check">
                    <input type="checkbox" checked={Boolean(bulk.group)} onChange={(e) => setBulk((b) => ({ ...b, group: e.target.checked }))} />
                    Juntar las fotos que terminan en número como un solo producto (<code>badee-1.jpg</code> y <code>badee-2.jpg</code> = “Badee”)
                  </label>
                  <div className="adm__row">
                    <label>Son
                      <select value={bulk.type} onChange={(e) => setBulk((b) => ({ ...b, type: e.target.value }))}>
                        <option value="perfume">Perfumes</option>
                        <option value="reloj">Relojes</option>
                      </select>
                    </label>
                    <button type="button" className="adm__btn adm__btn--solid" disabled={bulk.busy} onClick={() => bulkRef.current?.click()}>{bulk.busy ? 'Subiendo…' : 'Elegir fotos (varias)'}</button>
                    <input ref={bulkRef} type="file" accept="image/*" multiple hidden onChange={bulkPhotos} />
                  </div>
                </div>
                {data.products.length === 0 ? (
                  <div className="adm__empty">
                    <p>Todavía no hay productos en el panel.</p>
                    <p className="adm__help">Crea el primero con los botones de arriba, o sube muchas fotos de una vez.</p>
                  </div>
                ) : (
                  <>
                    <div className="adm__row">
                      <label>Buscar<input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nombre…" /></label>
                      <label>Tipo
                        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
                          <option value="">Todos</option>
                          <option value="perfume">Perfumes</option>
                          <option value="reloj">Relojes</option>
                        </select>
                      </label>
                    </div>
                    <div className="adm__bar">
                      <label className="adm__check">
                        <input
                          type="checkbox" checked={shown.length > 0 && shown.every((p) => picked.includes(p.id))}
                          onChange={(e) => setPicked(e.target.checked ? shown.map((p) => p.id) : [])}
                        /> Seleccionar todos ({shown.length})
                      </label>
                      {picked.length > 0 && (
                        <>
                          <select value={catPick} onChange={(e) => setCatPick(e.target.value)} aria-label="Categoría">
                            <option value="">Categoría…</option>
                            {cats.map((c) => <option key={c.id} value={c.name}>{c.name} ({TYPES[c.type]})</option>)}
                          </select>
                          <button type="button" className="adm__btn adm__btn--solid" disabled={!catPick} onClick={() => categorizeMany(true)}>Agregar a la categoría ({picked.length})</button>
                          <button type="button" className="adm__btn" disabled={!catPick} onClick={() => categorizeMany(false)}>Quitar de la categoría</button>
                          <button type="button" className="adm__btn adm__btn--solid" onClick={() => featureMany(true)}>★ Marcar destacados</button>
                          <button type="button" className="adm__btn" onClick={() => featureMany(false)}>Quitar destacados</button>
                          <button type="button" className="adm__btn" onClick={removeMany}>Borrar seleccionados ({picked.length})</button>
                        </>
                      )}
                    </div>
                    <ul className="adm__list">
                      {shown.map((p) => (
                        <li key={p.id} className={p.active === false ? 'off' : ''}>
                          <input
                            type="checkbox" className="adm__pick" aria-label={`Seleccionar ${p.name}`} checked={picked.includes(p.id)}
                            onChange={() => setPicked((c) => (c.includes(p.id) ? c.filter((x) => x !== p.id) : [...c, p.id]))}
                          />
                          <Thumb src={p.photo} />
                          <span className="adm__info">
                            <strong>{p.name}</strong>
                            <small>{TYPES[p.type]} · {p.tag || 'Sin etiqueta'} · {firstPrice(p) ? money(firstPrice(p)) : 'Sin precio'}</small>
                            <small>
                              {p.active === false && <span className="adm__badge adm__badge--out">Oculto</span>}
                              {Number(p.discount_percent) > 0 && <span className="adm__badge">-{p.discount_percent}%</span>}
                              {p.model3d?.enabled && <span className="adm__badge">3D</span>}
                            </small>
                          </span>
                          <button type="button" onClick={() => editProduct(p)}>Editar</button>
                          <button type="button" onClick={() => removeProduct(p)}>Borrar</button>
                        </li>
                      ))}
                      {shown.length === 0 && <li className="adm__empty">No hay productos que coincidan.</li>}
                    </ul>
                  </>
                )}
              </>
            )}

            {!loading && tab === 'categorias' && (
              <>
                <p className="adm__help">Las categorías salen en el menú “Colecciones”, en el inicio y tienen su propia página. Para meter un producto en una categoría, márcala al editar el producto.</p>
                <div className="adm__bar"><button type="button" className="adm__btn adm__btn--solid" onClick={newCategory}>+ Nueva categoría</button></div>
                {data.categories.length === 0 && <div className="adm__empty"><p>Todavía no hay categorías propias: la tienda usa las originales.</p><button type="button" className="adm__btn" onClick={seed}>Cargar las categorías actuales</button></div>}
                {['perfume', 'reloj'].map((type) => {
                  const list = cats.filter((c) => c.type === type)
                  return list.length > 0 && (
                    <section key={type}>
                      <h2 className="adm__h2">{type === 'perfume' ? 'Perfumes' : 'Relojería'}</h2>
                      <ul className="adm__list">
                        {list.map((c) => (
                          <li key={c.id} className={c.active === false ? 'off' : ''}>
                            <span className="adm__info">
                              <strong>{c.name}</strong>
                              <small>{data.products.filter((p) => (p.categories ?? []).includes(c.name)).length} productos marcados · búsqueda: “{c.query || c.name}”{c.active === false ? ' · oculta' : ''}</small>
                            </span>
                            <button type="button" onClick={() => setEditing({ kind: 'category', data: { ...c, query: c.query ?? '' } })}>Editar</button>
                            <button type="button" onClick={() => removeCategory(c)}>Borrar</button>
                          </li>
                        ))}
                      </ul>
                    </section>
                  )
                })}
              </>
            )}

            {!loading && tab === 'portada' && <PortalsTab settings={data.settings} missing={data.settingsMissing} onSave={(portals) => attempt(() => store.saveSetting('portals', portals), 'Portada guardada')} />}

            {!loading && tab === 'ofertas' &&<OffersTab products={data.products} onSet={setOffer} onSetMany={setOffers} />}
          </>
        )}
      </div>
    </main>
  )
}

function Thumb({ src }) {
  const [failed, setFailed] = useState(false)
  return src && !failed ? <img key={src} src={imgUrl(src)} alt="" loading="lazy" onError={() => setFailed(true)} /> : <span className="adm__thumb-empty">{src ? 'No carga' : 'Sin foto'}</span>
}

// ---------- Portada: fotos de las dos tarjetas "Perfumes" y "Relojería" ----------
function PortalsTab({ settings, missing, onSave }) {
  const [p, setP] = useState({ perfume: '', reloj: '', ...(settings?.portals ?? {}) })
  return (
    <>
      <p className="adm__help">Las dos fotos grandes de la portada (tarjetas “Perfumes” y “Relojería”). Si quitas una, la tienda usa la foto original. Va mejor una foto vertical con fondo oscuro.</p>
      {missing && <p className="adm__error">Falta crear la tabla de ajustes: corre otra vez <b>supabase/lattafa.sql</b> en el SQL Editor de Supabase.</p>}
      <div className="adm__faces">
        <PhotoSlot label="Tarjeta Perfumes" value={p.perfume} onChange={(v) => setP((c) => ({ ...c, perfume: v }))} />
        <PhotoSlot label="Tarjeta Relojería" value={p.reloj} onChange={(v) => setP((c) => ({ ...c, reloj: v }))} />
      </div>
      <div className="adm__actions">
        <button type="button" className="adm__btn adm__btn--solid" onClick={() => onSave(p)}>Guardar portada</button>
      </div>
    </>
  )
}

// ---------- Ofertas ----------
function OffersTab({ products, onSet, onSetMany }) {
  const [picked, setPicked] = useState([]) // ids marcados
  const [find, setFind] = useState('')
  const [open, setOpen] = useState(false) // formulario "Nueva oferta"
  const [pct, setPct] = useState('20')
  const [ends, setEnds] = useState('')
  const clamp = (v) => Math.min(90, Math.max(1, Math.round(Number(v)) || 0))
  const inOffer = products.filter((p) => Number(p.discount_percent) > 0)
  const free = products.filter((p) => !(Number(p.discount_percent) > 0)).sort((a, b) => a.name.localeCompare(b.name))

  return (
    <>
      <p className="adm__help">Ponle un descuento a un producto, con fecha de fin opcional: al llegar la hora la oferta se quita sola y el precio vuelve a la normalidad. En la tienda sale el precio anterior tachado.</p>
      {products.length === 0 && <p className="adm__empty">Primero crea productos en la pestaña Productos.</p>}
      {!open && <button type="button" className="adm__btn adm__btn--solid" onClick={() => setOpen(true)} disabled={!free.length}>+ Nueva oferta</button>}
      {open && <div className="adm__box">
        <h3 style={{ margin: '0 0 10px' }}>Nueva oferta</h3>
        <label>Productos (marca todos los que quieras)
          <input type="search" placeholder="Buscar producto…" value={find} onChange={(e) => setFind(e.target.value)} />
        </label>
        <div className="adm__pickbox">
          {free.filter((p) => norm(p.name).includes(norm(find.trim()))).map((p) => (
            <label key={p.id} className="adm__check">
              <input type="checkbox" checked={picked.includes(p.id)} onChange={() => setPicked((c) => (c.includes(p.id) ? c.filter((x) => x !== p.id) : [...c, p.id]))} /> {p.name}
            </label>
          ))}
        </div>
        <p className="adm__help">{picked.length} {picked.length === 1 ? 'producto marcado' : 'productos marcados'}</p>
        <div className="adm__row">
          <label>Descuento (%)<input type="number" min="1" max="90" value={pct} onChange={(e) => setPct(e.target.value)} /></label>
          <label>Termina (opcional)<input type="datetime-local" value={ends} onChange={(e) => setEnds(e.target.value)} /></label>
        </div>
        <div className="adm__quick">
          <span>Atajos:</span>
          <button type="button" className="adm__btn" onClick={() => setEnds(toInput(inHours(24)))}>24 horas</button>
          <button type="button" className="adm__btn" onClick={() => setEnds(toInput(inHours(72)))}>3 días</button>
          <button type="button" className="adm__btn" onClick={() => setEnds(toInput(inHours(168)))}>7 días</button>
          <button type="button" className="adm__btn" onClick={() => setEnds('')}>Sin fecha</button>
        </div>
        <div className="adm__actions">
          <button
            type="button" className="adm__btn adm__btn--solid" disabled={!picked.length || !(Number(pct) > 0)}
            onClick={() => { onSetMany(products.filter((p) => picked.includes(p.id)), { discount_percent: clamp(pct), offer_ends_at: ends ? new Date(ends).toISOString() : '' }); setPicked([]); setOpen(false) }}
          >Crear oferta{picked.length > 1 ? ` (${picked.length} productos)` : ''}</button>
          <button type="button" className="adm__btn" onClick={() => { setOpen(false); setPicked([]) }}>Cancelar</button>
        </div>
      </div>}

      <h2 className="adm__h2">En oferta ({inOffer.length})</h2>
      <ul className="adm__list">
        {inOffer.map((p) => {
          const d = Number(p.discount_percent)
          const base = firstPrice(p)
          return (
            <li key={p.id} className={expired(p.offer_ends_at) ? 'off' : ''}>
              <Thumb src={p.photo} />
              <span className="adm__info">
                <strong>{p.name}</strong>
                <small>{base ? `${money(base)} → ${money(Math.round((base * (1 - d / 100)) / 1000) * 1000)}` : 'Sin precio'}</small>
                <small>
                  {p.offer_ends_at ? (expired(p.offer_ends_at) ? <span className="adm__badge adm__badge--out">Terminó el {fmtDate(p.offer_ends_at)}</span> : `Hasta el ${fmtDate(p.offer_ends_at)}`) : 'Sin fecha de fin'}
                </small>
                <small className="adm__stock">
                  Descuento:
                  <button type="button" aria-label="Bajar" onClick={() => onSet(p, { discount_percent: clamp(d - 5) })}>−</button>
                  <b>{d}%</b>
                  <button type="button" aria-label="Subir" onClick={() => onSet(p, { discount_percent: clamp(d + 5) })}>+</button>
                </small>
              </span>
              <button type="button" onClick={() => onSet(p, { discount_percent: '', offer_ends_at: '' })}>Quitar</button>
            </li>
          )
        })}
        {inOffer.length === 0 && <li className="adm__empty">Todavía no hay productos en oferta.</li>}
      </ul>
    </>
  )
}

// ---------- Formularios ----------
function useForm(initial) {
  const [f, setF] = useState(initial)
  const set = (patch) => setF((cur) => ({ ...cur, ...(typeof patch === 'function' ? patch(cur) : patch) }))
  const bind = (k) => ({ value: f[k] ?? '', onChange: (e) => set({ [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }) })
  return [f, set, bind]
}

function Actions({ busy, onCancel }) {
  return (
    <div className="adm__actions">
      <button className="adm__btn adm__btn--solid" disabled={busy}>{busy ? 'Guardando…' : 'Guardar'}</button>
      <button type="button" className="adm__btn" onClick={onCancel}>Cancelar</button>
    </div>
  )
}

// Pega lo que está copiado sin usar el teclado (útil en pantallas táctiles).
function PasteButton({ onText }) {
  const [err, setErr] = useState('')
  const paste = async () => {
    setErr('')
    try {
      const text = (await navigator.clipboard.readText()).trim()
      if (text) onText(text)
      else setErr('No hay nada copiado.')
    } catch {
      setErr('El navegador no dio permiso para pegar. Toca “Permitir” cuando lo pida.')
    }
  }
  return (
    <>
      <button type="button" className="adm__btn adm__paste" onClick={paste}>Pegar</button>
      {err && <small className="adm__error">{err}</small>}
    </>
  )
}

// Una foto: subir, ver y quitar
function PhotoSlot({ label, value, onChange, hint, shape = false, onOutline }) {
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [draft, setDraft] = useState(null) // foto elegida que se está recortando
  // Termina el recorte: sube la foto (con Supabase) y la deja puesta en el casillero.
  const finish = async (url, outline, holes) => {
    setDraft(null)
    setBusy(true)
    setErr('')
    try {
      onChange(await store.persistImage(url))
      if (outline !== undefined) onOutline?.(outline, holes ?? [])
    } catch (x) {
      setErr(`No se pudo subir: ${x.message || 'error'}`)
    } finally {
      setBusy(false)
    }
  }
  const pick = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setBusy(true)
    setErr('')
    try {
      setDraft(await store.uploadImage(file))
    } catch (x) {
      setErr(`No se pudo subir: ${x.message || 'error'}`)
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="adm__slot">
      <span className="adm__slot__label">{label}</span>
      {value ? (
        <div className="adm__slot__img">
          <img src={imgUrl(value)} alt="" loading="lazy" />
          <div className="adm__slot__bar">
            <button type="button" onClick={() => setDraft(value)}>Recortar</button>
            <button type="button" onClick={() => onChange('')}>Quitar</button>
          </div>
        </div>
      ) : (
        <label className="adm__slot__add">{busy ? 'Subiendo…' : '+ Subir'}<input type="file" accept="image/*" hidden onChange={pick} disabled={busy} /></label>
      )}
      {hint && <small className="adm__help">{hint}</small>}
      {err && <small className="adm__error">{err}</small>}
      {draft && (shape
        ? <ShapeCropper src={draft} onCancel={() => setDraft(null)} onDone={({ url, outline, holes }) => finish(url, outline, holes)} />
        : <Cropper src={draft} onCancel={() => setDraft(null)} onDone={(url) => finish(url)} />)}
    </div>
  )
}

// Varias fotos (la primera de la lista es la que va después de la portada)
function PhotoList({ photos, onChange }) {
  const [busy, setBusy] = useState(false)
  const add = async (e) => {
    const files = [...(e.target.files || [])]
    e.target.value = ''
    if (!files.length) return
    setBusy(true)
    try {
      const urls = []
      for (const f of files) urls.push(await store.persistImage(await store.uploadImage(f)))
      onChange([...photos, ...urls])
    } finally {
      setBusy(false)
    }
  }
  const move = (i, d) => {
    const next = [...photos]
    ;[next[i], next[i + d]] = [next[i + d], next[i]]
    onChange(next)
  }
  return (
    <div className="adm__photos">
      {photos.map((src, i) => (
        <div className="adm__slot__img" key={i}>
          <img src={imgUrl(src)} alt="" loading="lazy" />
          <div className="adm__slot__bar">
            <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Mover a la izquierda">◀</button>
            <button type="button" onClick={() => move(i, 1)} disabled={i === photos.length - 1} aria-label="Mover a la derecha">▶</button>
            <button type="button" onClick={() => onChange(photos.filter((_, j) => j !== i))}>Quitar</button>
          </div>
        </div>
      ))}
      <label className="adm__slot__add">{busy ? 'Subiendo…' : '+ Fotos'}<input type="file" accept="image/*" multiple hidden onChange={add} disabled={busy} /></label>
    </div>
  )
}

const BLANK_BOTTLE = { enabled: false, photos: { front: '', back: '', left: '', right: '', top: '', bottom: '' }, outlines: {} }
const WATCH_VIEWS = [
  ['front', 'Frente', 'El reloj de frente, con la correa. Marca la esfera y la correa.'],
  ['back', 'Atrás', 'La tapa trasera con la correa.'],
  ['left', 'Costado', 'De lado: define el grosor (caja gruesa, correa delgada).'],
  ['right', 'Otro costado', 'Del otro lado (opcional).'],
]
const BOTTLE_VIEWS = [
  ['front', 'Frente', 'Con la tapa, de frente.'],
  ['back', 'Atrás', 'Con la tapa, por detrás.'],
  ['left', 'Izquierda', 'De costado. Define el grosor.'],
  ['right', 'Derecha', 'Del otro costado.'],
  ['top', 'Arriba', 'La tapa vista desde arriba.'],
  ['bottom', 'Abajo', 'La base vista desde abajo.'],
]

function ProductForm({ initial, cats, onSaved, onCancel }) {
  const [f, set, bind] = useForm({ ...initial, sizes: initial.sizes?.length ? initial.sizes : store.blankProduct(initial.type).sizes, accordsText: (initial.accords ?? []).join(', '), discount_percent: initial.discount_percent ?? '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const isPerfume = f.type === 'perfume'
  // “Sin precio”: en la tienda sale “Consultar precio” y manda a WhatsApp.
  const [noPrice, setNoPrice] = useState(() => Boolean(initial.id) && !(initial.sizes ?? []).some((x) => Number(x.price) > 0))
  const myCats = cats.filter((c) => c.type === f.type)
  const m = f.model3d
  const b = { ...BLANK_BOTTLE, ...f.bottle }
  const setB = (patch) => set((cur) => ({ bottle: { ...BLANK_BOTTLE, ...cur.bottle, ...patch } }))
  const setBPhoto = (k, url) => set((cur) => {
    const bt = { ...BLANK_BOTTLE, ...cur.bottle }
    return { bottle: { ...bt, photos: { ...bt.photos, [k]: url }, outlines: url ? bt.outlines : { ...bt.outlines, [k]: null } } }
  })
  const setBOutline = (k, o, holes = []) => set((cur) => {
    const bt = { ...BLANK_BOTTLE, ...cur.bottle }
    return { bottle: { ...bt, outlines: { ...bt.outlines, [k]: o, [`${k}Holes`]: holes } } }
  })
  const setM = (patch) => set((cur) => ({ model3d: { ...cur.model3d, ...patch } }))
  const setFace = (k, v) => set((cur) => ({ model3d: { ...cur.model3d, faces: { ...cur.model3d.faces, [k]: v } } }))

  const setSize = (i, patch) => set({ sizes: f.sizes.map((s, k) => (k === i ? { ...s, ...patch } : s)) })
  const setSpec = (i, j, v) => set({ specs: f.specs.map((s, k) => (k === i ? s.map((x, n) => (n === j ? v : x)) : s)) })
  const toggleCat = (name) => set({ categories: f.categories.includes(name) ? f.categories.filter((n) => n !== name) : [...f.categories, name] })

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const { accordsText, ...rest } = f
      await store.saveProduct({
        ...rest,
        name: f.name.trim(), note: f.note.trim(), tag: f.tag.trim(), keywords: f.keywords.trim(),
        accords: accordsText.split(',').map((t) => t.trim()).filter(Boolean),
        // El precio es opcional: sin precio la tienda muestra “Consultar precio”.
        sizes: (isPerfume ? f.sizes.filter((s) => s.label.trim()) : [{ label: 'Único', price: f.sizes[0]?.price }]).map((s) => ({ label: s.label.trim(), price: !noPrice && Number(s.price) > 0 ? Number(s.price) : '' })),
        specs: f.specs.filter(([k, v]) => k.trim() && v.trim()),
        discount_percent: Number(f.discount_percent) > 0 ? Math.min(90, Math.round(Number(f.discount_percent))) : '',
      })
      return onSaved()
    } catch (err) {
      setError(`No se pudo guardar: ${err.message || 'error'}`)
      return setBusy(false)
    }
  }

  return (
    <form className="adm__form" onSubmit={submit}>
      <h2>{f.id ? 'Editar producto' : 'Nuevo producto'}</h2>
      <div className="adm__row">
        <label>Tipo
          <select value={f.type} onChange={(e) => set({ type: e.target.value, categories: [] })}>
            <option value="perfume">Perfume</option>
            <option value="reloj">Reloj</option>
          </select>
        </label>
        <div><label>Nombre<input required autoFocus {...bind('name')} /></label><PasteButton onText={(t) => set({ name: t })} /></div>
      </div>
      <div className="adm__row">
        <label>Etiqueta (Hombre, Mujer, Unisex, Nuevo…)<input list="adm-tags" {...bind('tag')} /></label>
        <datalist id="adm-tags"><option>Hombre</option><option>Mujer</option><option>Unisex</option><option>Nuevo</option></datalist>
        <div><label>Línea corta (marca · detalle)<input placeholder="Lattafa · Extrait · 100 ml" {...bind('note')} /></label><PasteButton onText={(t) => set({ note: t })} /></div>
      </div>
      <label>Palabras para la búsqueda (opcional)<input placeholder="arabe oud dorado…" {...bind('keywords')} /></label>

      {myCats.length > 0 && (
        <fieldset className="adm__cats">
          <legend>Categorías</legend>
          {myCats.map((c) => (
            <label key={c.id} className="adm__check"><input type="checkbox" checked={f.categories.includes(c.name)} onChange={() => toggleCat(c.name)} /> {c.name}</label>
          ))}
        </fieldset>
      )}

      <h3>{isPerfume ? 'Tamaños y precios' : 'Precio'}</h3>
      <label className="adm__check"><input type="checkbox" checked={noPrice} onChange={(e) => setNoPrice(e.target.checked)} /> Sin precio: en la tienda sale “Consultar precio” y lleva a WhatsApp</label>
      {(isPerfume ? f.sizes : f.sizes.slice(0, 1)).map((s, i) => (
        <div className="adm__row adm__row--size" key={i}>
          {isPerfume && <label>Tamaño<input placeholder="100 ML" value={s.label} onChange={(e) => setSize(i, { label: e.target.value })} /></label>}
          <label>Precio (pesos)<input type="number" min="0" step="1000" inputMode="numeric" disabled={noPrice} value={noPrice ? '' : s.price} onChange={(e) => setSize(i, { price: e.target.value })} /></label>
          {f.sizes.length > 1 && <button type="button" className="adm__btn" onClick={() => set({ sizes: f.sizes.filter((_, k) => k !== i) })}>Quitar</button>}
        </div>
      ))}
      {isPerfume && <button type="button" className="adm__btn" onClick={() => set({ sizes: [...f.sizes, { label: '', price: '' }] })}>+ Otro tamaño</button>}

      <h3>Descripción</h3>
      <div><label>Texto (un párrafo por línea)<textarea rows="4" {...bind('description')} /></label><PasteButton onText={(t) => set({ description: t })} /></div>
      <label>{isPerfume ? 'Acordes' : 'Características'} (separados por coma)<input placeholder={isPerfume ? 'Árabe, Oud, Ámbar' : 'Cronógrafo, Acero, Sumergible'} {...bind('accordsText')} /></label>

      <h3>Ficha técnica</h3>
      {f.specs.map(([k, v], i) => (
        <div className="adm__row adm__row--size" key={i}>
          <label>Dato<input placeholder="Marca" value={k} onChange={(e) => setSpec(i, 0, e.target.value)} /></label>
          <label>Valor<input placeholder="Lattafa" value={v} onChange={(e) => setSpec(i, 1, e.target.value)} /></label>
          <button type="button" className="adm__btn" onClick={() => set({ specs: f.specs.filter((_, n) => n !== i) })}>Quitar</button>
        </div>
      ))}
      <button type="button" className="adm__btn" onClick={() => set({ specs: [...f.specs, ['', '']] })}>+ Agregar dato</button>

      <h3>Fotos</h3>
      <PhotoSlot label="Portada" value={f.photo} onChange={(v) => set({ photo: v })} hint="Sale en las tarjetas y en la ficha. Se ve completa; mejor con fondo liso o transparente." />
      <p className="adm__help">Otras fotos (ángulos, detalle). Si pones el visor 3D, estas no se muestran.</p>
      <PhotoList photos={f.photos} onChange={(v) => set({ photos: v })} />

      <h3>Vista 3D (para girar con el dedo)</h3>
      <label className="adm__check adm__check--card">
        <input type="checkbox" checked={m.enabled} onChange={(e) => setM({ enabled: e.target.checked })} />
        <span><b>Mostrar el producto en 3D</b><small className="adm__help">{isPerfume ? 'Arma la caja con una foto por cada lado.' : 'Versión rápida: carátula y parte de atrás en una forma fija. Para la forma real del reloj usa la sección de abajo.'} Los lados que falten se completan solos.</small></span>
      </label>
      {m.enabled && !isPerfume && (
        <div className="adm__depth">
          Forma
          <select value={m.shape === 'box' ? 'box' : 'watch'} onChange={(e) => setM({ shape: e.target.value })}>
            <option value="watch">Reloj redondeado (carátula y atrás)</option>
            <option value="box">Caja con las 6 caras (frente, atrás, lados, arriba, abajo)</option>
          </select>
        </div>
      )}
      {m.enabled && (
        isPerfume || m.shape === 'box' ? (
          <>
          <div className="adm__faces">
            <PhotoSlot label="Frente" value={m.front} onChange={(v) => setM({ front: v })} hint="Si la dejas vacía usa la portada." />
            <PhotoSlot label="Atrás" value={m.faces.back} onChange={(v) => setFace('back', v)} />
            <PhotoSlot label="Izquierda" value={m.faces.left} onChange={(v) => setFace('left', v)} />
            <PhotoSlot label="Derecha" value={m.faces.right} onChange={(v) => setFace('right', v)} />
            <PhotoSlot label="Arriba" value={m.faces.top} onChange={(v) => setFace('top', v)} />
            <PhotoSlot label="Abajo" value={m.faces.bottom} onChange={(v) => setFace('bottom', v)} />
          </div>
          {m.faces.left || m.faces.right ? (
            <p className="adm__help">El grosor de la caja sale solo del recorte del costado: si lo recortas angosto, la caja sale delgada.</p>
          ) : (
            <label className="adm__depth">Grosor de la caja (sin foto del costado)
              <input type="range" min="0.2" max="1.2" step="0.05" value={m.depth ?? 0.7} onChange={(e) => setM({ depth: Number(e.target.value) })} />
              <small className="adm__help">{Number(m.depth ?? 0.7) < 0.45 ? 'Delgada' : Number(m.depth ?? 0.7) < 0.85 ? 'Normal' : 'Ancha'}</small>
            </label>
          )}
          </>
        ) : (
          <div className="adm__faces">
            <PhotoSlot label="Carátula (de frente)" value={m.front} onChange={(v) => setM({ front: v })} hint="Foto recortada del reloj visto de frente." />
            <PhotoSlot label="Parte de atrás" value={m.faces.back} onChange={(v) => setFace('back', v)} />
            <label className="adm__color">Color de la caja<input type="color" value={m.color} onChange={(e) => setM({ color: e.target.value })} /></label>
          </div>
        )
      )}

      <h3>{isPerfume ? 'Frasco en 3D (opcional)' : 'Reloj en 3D con su forma (recomendado)'}</h3>
      <label className="adm__check adm__check--card">
        <input type="checkbox" checked={b.enabled} onChange={(e) => setB({ enabled: e.target.checked })} />
        <span><b>{isPerfume ? 'Mostrar también el frasco en 3D' : 'Mostrar el reloj en 3D con su forma real'}</b><small className="adm__help">{isPerfume ? 'En la ficha aparecen los botones “Caja” y “Frasco”. ' : 'Reemplaza al 3D rápido de arriba. '}Cada vista se recorta marcando muchos puntos alrededor de {isPerfume ? 'el frasco' : 'el reloj (esfera redonda y correa)'} para que tome su forma.</small></span>
      </label>
      {b.enabled && (
        <>
          <p className="adm__help">Sube cada vista y márcale muchos puntos siguiendo el borde. El frente y un costado son los más importantes: de ahí sale la forma y el grosor. Las vistas que falten se rellenan con un color oscuro.</p>
          <div className="adm__faces">
            {(isPerfume ? BOTTLE_VIEWS : WATCH_VIEWS).map(([k, label, hint]) => (
              <PhotoSlot key={k} label={label} shape value={b.photos[k]} onChange={(v) => setBPhoto(k, v)} onOutline={(o, hs) => setBOutline(k, o, hs)} hint={hint} />
            ))}
          </div>
        </>
      )}

      <h3>Visibilidad</h3>
      <div className="adm__checks">
        <label className="adm__check"><input type="checkbox" checked={f.active !== false} onChange={(e) => set({ active: e.target.checked })} /> Visible en la tienda</label>
        <label className="adm__check"><input type="checkbox" checked={Boolean(f.featured)} onChange={(e) => set({ featured: e.target.checked })} /> Destacado (sale primero en el catálogo y en el menú)</label>
      </div>
      <div className="adm__row">
        <label>Descuento (%) — opcional<input type="number" min="1" max="90" placeholder="Sin descuento" {...bind('discount_percent')} /></label>
        <label>Termina (opcional)<input type="datetime-local" value={toInput(f.offer_ends_at)} onChange={(e) => set({ offer_ends_at: e.target.value ? new Date(e.target.value).toISOString() : '' })} /></label>
      </div>

      {error && <p className="adm__error" role="alert">{error}</p>}
      <Actions busy={busy} onCancel={onCancel} />
    </form>
  )
}

function CategoryForm({ initial, onSaved, onCancel }) {
  const [f, set, bind] = useForm(initial)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await store.saveCategory({ ...(f.id ? { id: f.id } : {}), name: f.name.trim(), type: f.type, query: f.query.trim(), sort: Number(f.sort) || 0, active: f.active !== false })
      onSaved()
    } catch (err) {
      setError(`No se pudo guardar: ${err.message || 'error'}`)
      setBusy(false)
    }
  }
  return (
    <form className="adm__form" onSubmit={submit}>
      <h2>{f.id ? 'Editar categoría' : 'Nueva categoría'}</h2>
      <div className="adm__row">
        <label>Nombre<input required autoFocus {...bind('name')} /></label>
        <label>Va en
          <select {...bind('type')}>
            <option value="perfume">Perfumes</option>
            <option value="reloj">Relojería</option>
          </select>
        </label>
      </div>
      <div className="adm__row">
        <label>Orden (menor sale primero)<input type="number" {...bind('sort')} /></label>
        <label className="adm__check"><input type="checkbox" checked={f.active !== false} onChange={(e) => set({ active: e.target.checked })} /> Visible en la tienda</label>
      </div>
      <label>Búsqueda que usa (opcional)
        <input placeholder="Déjalo vacío para usar el nombre" {...bind('query')} />
        <small className="adm__help">Las categorías nuevas muestran los productos que marques al editarlos. Las originales usan una búsqueda (ej. “perfume hombre”).</small>
      </label>
      {error && <p className="adm__error" role="alert">{error}</p>}
      <Actions busy={busy} onCancel={onCancel} />
    </form>
  )
}
