import { useEffect, useRef, useState } from 'react'
import Button from '../ui/Button'
import ProductArt from '../icons/ProductArt'
import ProductCard from '../catalog/ProductCard'
import Viewer3D from '../ui/Viewer3D'
import useCart from '../../hooks/useCart'
import { BUSINESS } from '../../data/site'
import { useCatalog } from '../../lib/catalog'
import { whatsappLink } from '../../lib/whatsapp'
import { cartProduct } from '../../lib/cart'
import './ProductPage.css'

const money = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })

const BENEFITS = [
  { icon: 'ship', title: 'Envíos a todo el país', text: 'Por Interrapidísimo o la transportadora que prefieras.' },
  { icon: 'shield', title: '100% original', text: 'Perfumes y relojes originales, de alta gama.' },
  { icon: 'clock', title: 'Apartado', text: `Resérvalo con ${BUSINESS.layaway.amount} por ${BUSINESS.layaway.days} días.` },
  { icon: 'card', title: 'Paga como prefieras', text: 'Nequi, Addi, Sistecrédito y tarjetas.' },
]

const TRUST = [
  { icon: 'chat', label: 'Contáctanos' },
  { icon: 'lock', label: 'Pagos seguros' },
  { icon: 'swap', label: 'Cambios fáciles' },
  { icon: 'ship', label: 'Envíos a todo el país' },
]

const ICONS = {
  ship: <><path d="M3 7l9-4 9 4v10l-9 4-9-4V7z" /><path d="M3 7l9 4 9-4M12 11v10" /></>,
  shield: <><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z" /><path d="M9 12l2 2 4-4" /></>,
  clock: <><circle cx="12" cy="12" r="8" /><path d="M12 8v4l3 2" /></>,
  card: <><rect x="3" y="6" width="18" height="12" rx="2" /><path d="M3 10h18M7 15h3" /></>,
  chat: <><path d="M4 5h16v11H9l-5 4V5z" /><path d="M8 10h8" /></>,
  lock: <><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>,
  swap: <><path d="M4 8h14l-3-3M20 16H6l3 3" /></>,
}

function Icon({ name, size = 22 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[name]}
    </svg>
  )
}

// Ficha del producto: galería, precio, tallas, cantidad, descripción, detalles y relacionados.
export default function ProductPage({ product, onBack, onOpen }) {
  const { details, products: PRODUCTS } = useCatalog()
  const detail = details[product.id] ?? { accords: [], sizes: [], description: [product.note], specs: [] }
  const sizes = detail.sizes
  const { add } = useCart()
  const [size, setSize] = useState(Math.max(sizes.length - 1, 0))
  const [qty, setQty] = useState(1)
  const [view, setView] = useState(0)
  const [added, setAdded] = useState(false)
  const timer = useRef(null)

  useEffect(() => {
    window.scrollTo({ top: 0 })
    return () => clearTimeout(timer.current)
  }, [])

  const chosen = sizes[size]
  const label = chosen && sizes.length > 1 ? `${product.name} (${chosen.label})` : product.name
  const isPerfume = product.type === 'perfume'

  const handleAdd = () => {
    add(cartProduct(product, chosen), qty)
    setAdded(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setAdded(false), 1600)
  }

  // Fotos reales: `photos` en details.js o `photo` del producto. Sin fotos se usa la ilustración.
  const photos = detail.photos ?? (product.photo ? [product.photo] : [])
  // `model3d` (details.js): fotos de cada lado para el visor 3D. Sin él se usa la foto normal.
  // Botones de la galería, lado a lado: Fotos · Caja 3D · Frasco 3D (solo los que tenga el producto).
  const views = [
    { key: 'photos', label: 'Fotos' },
    detail.model3d && { key: 'box', label: product.type === 'reloj' ? 'Reloj 3D' : 'Caja 3D', model: detail.model3d },
    detail.bottle3d && { key: 'bottle', label: detail.bottle3d.label ?? 'Frasco 3D', model: detail.bottle3d },
  ].filter(Boolean)
  // Si hay 3D se abre en 3D; si no, en fotos.
  const [which, setWhich] = useState(() => Math.max(0, views.findIndex((v) => v.model)))
  const current = views[Math.min(which, views.length - 1)]
  const model3d = current.model ?? null

  const related = PRODUCTS.filter((p) => p.type === product.type && p.id !== product.id).slice(0, 4)
  const rows = [...detail.specs]
  if (detail.pyramid) {
    rows.push(['Notas de salida', detail.pyramid.salida], ['Notas de corazón', detail.pyramid.corazon], ['Notas de base', detail.pyramid.base])
  }

  return (
    <div className="ppage">
      <div className="ppage__top">
        <button type="button" className="ppage__back" onClick={onBack}>← Volver</button>
      </div>

      <section className="ppage__main">
        <div className={`gallery ${model3d ? 'gallery--360' : ''}`}>
          <ul className="gallery__thumbs" aria-label="Vistas del producto">
            {!model3d && (photos.length ? photos : [0, 1, 2]).map((item, i) => (
              <li key={i}>
                <button type="button" className={i === view ? 'is-active' : ''} aria-label={`Vista ${i + 1}`} onClick={() => setView(i)}>
                  {photos.length ? <img className="gallery__thumb" src={item} alt="" /> : <ProductArt type={product.type} className={`gallery__mini v${i}`} />}
                </button>
              </li>
            ))}
          </ul>
          <div className={`gallery__stage ${!model3d && photos.length ? 'gallery__stage--flat' : 'arch'}`} style={photos.length || model3d ? { '--photo': `url(${model3d ? model3d.front : photos[view] ?? photos[0]})` } : undefined}>
            <span className="gallery__badge">{product.tag}</span>
            {views.length > 1 && (
              <div className="gallery__modes" role="tablist" aria-label="Qué ver del producto">
                {views.map((m, i) => (
                  <button key={m.key} type="button" role="tab" aria-selected={i === which} className={i === which ? 'is-active' : ''} onClick={() => setWhich(i)}>{m.label}</button>
                ))}
              </div>
            )}
            {model3d ? (
              <Viewer3D key={current.key} model={model3d} name={product.name} />
            ) : photos.length ? (
              <img className="gallery__photo" src={photos[view] ?? photos[0]} alt={product.name} key={view} />
            ) : (
              <ProductArt type={product.type} className={`gallery__art v${view}`} key={view} />
            )}
          </div>
        </div>

        <div className="buy">
          <p className="eyebrow">{isPerfume ? 'Perfume' : 'Reloj'}</p>
          <h1 className="buy__title">{product.name}</h1>
          <p className="buy__note">{product.note}</p>
          <ul className="buy__chips">
            {detail.accords.map((a) => <li key={a}>{a}</li>)}
          </ul>

          {!chosen && <p className="buy__price">Consultar precio</p>}
          {chosen && (
            <p className="buy__price" key={chosen.label}>
              {chosen.was && <s>{money.format(chosen.was)}</s>}
              {money.format(chosen.price)}
              {detail.discount > 0 && <em className="buy__off">-{detail.discount}%</em>}
            </p>
          )}

          {sizes.length > 1 && (
            <div className="buy__sizes" role="radiogroup" aria-label="Tamaño">
              {sizes.map((s, i) => (
                <button key={s.label} type="button" role="radio" aria-checked={i === size} className={i === size ? 'is-active' : ''} onClick={() => setSize(i)}>
                  <span>{s.label}</span>
                  <b>{money.format(s.price)}</b>
                </button>
              ))}
            </div>
          )}

          {chosen && <div className="buy__row">
            <div className="buy__qty" aria-label="Cantidad">
              <button type="button" aria-label="Menos" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
              <span aria-live="polite">{qty}</span>
              <button type="button" aria-label="Más" onClick={() => setQty((q) => q + 1)}>+</button>
            </div>
            <button type="button" className={`buy__add ${added ? 'is-added' : ''}`} onClick={handleAdd}>
              {added ? 'Añadido a la bolsa ✓' : 'Añadir a la bolsa'}
            </button>
          </div>}
          <Button variant="ghost" className="btn--attn" href={whatsappLink(chosen ? `Hola, quiero información de ${label}` : `Hola, quiero saber el precio de ${label}`)} external>{chosen ? 'Preguntar por WhatsApp' : 'Consultar precio por WhatsApp'}</Button>

          <ul className="benefits">
            {BENEFITS.map((b, i) => (
              <li key={b.title} style={{ '--i': i }}>
                <span className="benefits__icon"><Icon name={b.icon} /></span>
                <div><strong>{b.title}</strong><span>{b.text}</span></div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="ppage__info">
        <h2 className="ppage__h">{isPerfume ? 'Descripción olfativa' : 'Descripción'}</h2>
        <div className="ppage__cols">
          <div>
            <h3>Descripción</h3>
            {detail.description.map((t, i) => <p key={i}>{t}</p>)}
          </div>
          <div>
            <h3>{isPerfume ? 'Acerca del perfume' : 'Acerca del reloj'}</h3>
            <dl className="specs">
              {rows.map(([k, v]) => (
                <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section className="trust">
        {TRUST.map((t) => (
          <div key={t.label}><Icon name={t.icon} size={34} /><strong>{t.label}</strong></div>
        ))}
      </section>

      {related.length > 0 && (
        <section className="ppage__related">
          <h2 className="ppage__h">Te podría interesar</h2>
          <div className="catalog__body" data-visible="">
            <div className="catalog__grid">
              {related.map((p, i) => <ProductCard key={p.id} product={p} index={i} onOpen={onOpen} />)}
            </div>
          </div>
        </section>
      )}
      <p className="ppage__note">Fotos, precios y descripciones de ejemplo: se reemplazan con los datos reales.</p>
    </div>
  )
}
