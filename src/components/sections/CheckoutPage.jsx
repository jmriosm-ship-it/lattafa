import { useEffect, useState } from 'react'
import useCart from '../../hooks/useCart'
import { lineTotal, money } from '../../lib/cart'
import { BUSINESS } from '../../data/site'
import { whatsappLink } from '../../lib/whatsapp'
import './CheckoutPage.css'

const CARRIERS = ['Interrapidísimo', 'Otra transportadora']
const PAYMENTS = [...BUSINESS.payments.filter((p) => !['Visa', 'Mastercard', 'Débito y crédito'].includes(p.name)).map((p) => p.name), 'Tarjeta de crédito o débito', 'Pago en el local']
const EMPTY = { name: '', phone: '', department: '', city: '', address: '', area: '', carrier: CARRIERS[0], otherCarrier: '', payment: '', notes: '', consent: false }

function buildMessage(items, subtotal, f) {
  const lines = items.map((i) => `• ${i.qty} x ${i.product.name}${i.product.price ? ` — ${money.format(lineTotal(i))}` : ''}`)
  const carrier = f.carrier === CARRIERS[1] ? f.otherCarrier || CARRIERS[1] : f.carrier
  return [
    'Hola, quiero hacer este pedido:',
    '',
    ...lines,
    subtotal ? `\nSubtotal: ${money.format(subtotal)} (envío a convenir)` : '',
    '',
    'DATOS DE ENTREGA',
    `Nombre: ${f.name}`,
    `Celular: ${f.phone}`,
    `Departamento: ${f.department}`,
    `Ciudad: ${f.city}`,
    `Dirección: ${f.address}`,
    f.area ? `Barrio / referencia: ${f.area}` : null,
    `Transportadora: ${carrier}`,
    `Método de pago: ${f.payment}`,
    f.notes ? `Notas: ${f.notes}` : null,
  ].filter((l) => l !== null).join('\n')
}

// Pedido: resumen de la bolsa, datos de entrega, transportadora y pago. Se envía por WhatsApp al dueño.
export default function CheckoutPage({ onBack }) {
  const { items, count, setQty, remove, clear } = useCart()
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [sentLink, setSentLink] = useState('')

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [])

  const subtotal = items.reduce((n, i) => n + lineTotal(i), 0)
  const set = (key) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setForm((f) => ({ ...f, [key]: value }))
    setErrors((er) => ({ ...er, [key]: undefined }))
  }
  const openPolicy = (id) => window.dispatchEvent(new CustomEvent('open-policy', { detail: id }))

  const submit = (e) => {
    e.preventDefault()
    const er = {}
    if (!form.name.trim()) er.name = 'Escribe tu nombre'
    if (form.phone.replace(/\D/g, '').length < 10) er.phone = 'Escribe un celular de 10 dígitos'
    if (!form.department.trim()) er.department = 'Escribe el departamento'
    if (!form.city.trim()) er.city = 'Escribe la ciudad'
    if (!form.address.trim()) er.address = 'Escribe la dirección'
    if (form.carrier === CARRIERS[1] && !form.otherCarrier.trim()) er.otherCarrier = 'Indica cuál transportadora'
    if (!form.payment) er.payment = 'Elige un método de pago'
    if (!form.consent) er.consent = 'Debes aceptar para continuar'
    setErrors(er)
    if (Object.keys(er).length) {
      document.querySelector('.field.has-error')?.scrollIntoView({ block: 'center', behavior: 'smooth' })
      return
    }
    const link = whatsappLink(buildMessage(items, subtotal, form))
    setSentLink(link)
    window.open(link, '_blank', 'noopener')
  }

  const finish = () => {
    clear()
    onBack()
  }

  const field = (key, label, props = {}, optional) => (
    <label className={`field ${errors[key] ? 'has-error' : ''}`}>
      <span>{label}{optional && <em> (opcional)</em>}</span>
      <input value={form[key]} onChange={set(key)} {...props} />
      {errors[key] && <small role="alert">{errors[key]}</small>}
    </label>
  )

  if (sentLink) {
    return (
      <div className="co co--done">
        <h1 className="co__title">Casi listo</h1>
        <p>Se abrió WhatsApp con tu pedido. Envía el mensaje para que lo confirmemos: te responderemos con la disponibilidad, el costo del envío y cómo pagar.</p>
        <p className="co__hint">¿No se abrió? <a href={sentLink} target="_blank" rel="noreferrer">Abre WhatsApp aquí</a>.</p>
        <button type="button" className="co__send" onClick={finish}>Seguir comprando</button>
      </div>
    )
  }

  return (
    <div className="co">
      <button type="button" className="co__back" onClick={onBack}>← Seguir comprando</button>
      <h1 className="co__title">Tu pedido <small>{count} {count === 1 ? 'pieza' : 'piezas'}</small></h1>

      {items.length === 0 ? (
        <p className="co__empty">Tu bolsa está vacía. Agrega un perfume o un reloj para continuar.</p>
      ) : (
        <form className="co__grid" onSubmit={submit} noValidate>
          <div className="co__main">
            <ul className="co__items">
              {items.map((i) => (
                <li key={i.product.id}>
                  <div className="co__info">
                    <strong>{i.product.name}</strong>
                    <span>{i.product.type === 'perfume' ? 'Perfume' : 'Reloj'}{i.product.price ? ` · ${money.format(i.product.price)}` : ''}</span>
                  </div>
                  <div className="co__qty">
                    <button type="button" aria-label="Menos" onClick={() => setQty(i.product.id, i.qty - 1)}>−</button>
                    <span aria-live="polite">{i.qty}</span>
                    <button type="button" aria-label="Más" onClick={() => setQty(i.product.id, i.qty + 1)}>+</button>
                  </div>
                  <div className="co__line">
                    {i.product.price ? <b>{money.format(lineTotal(i))}</b> : null}
                    <button type="button" onClick={() => remove(i.product.id)}>Quitar</button>
                  </div>
                </li>
              ))}
            </ul>

            <section className="co__card">
              <h2>Datos de entrega</h2>
              <p className="co__sub">Con esto armamos tu pedido y te lo enviamos por WhatsApp.</p>
              <div className="co__fields">
                {field('name', 'Nombre completo', { autoComplete: 'name' })}
                {field('phone', 'Celular', { type: 'tel', inputMode: 'tel', placeholder: '300 123 4567', autoComplete: 'tel' })}
                {field('department', 'Departamento', { autoComplete: 'address-level1' })}
                {field('city', 'Ciudad / municipio', { autoComplete: 'address-level2' })}
                <div className="co__wide">{field('address', 'Dirección', { placeholder: 'Calle, número, apto…', autoComplete: 'street-address' })}</div>
                <div className="co__wide">{field('area', 'Barrio / punto de referencia', {}, true)}</div>
              </div>
            </section>

            <section className="co__card">
              <h2>Transportadora y pago</h2>
              <div className="co__fields">
                <label className="field">
                  <span>Transportadora</span>
                  <select value={form.carrier} onChange={set('carrier')}>
                    {CARRIERS.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </label>
                <label className={`field ${errors.payment ? 'has-error' : ''}`}>
                  <span>Método de pago</span>
                  <select value={form.payment} onChange={set('payment')}>
                    <option value="">Elige uno</option>
                    {PAYMENTS.map((p) => <option key={p}>{p}</option>)}
                  </select>
                  {errors.payment && <small role="alert">{errors.payment}</small>}
                </label>
                {form.carrier === CARRIERS[1] && (
                  <div className="co__wide">{field('otherCarrier', '¿Cuál transportadora?', { placeholder: 'Ej. Servientrega, Coordinadora…' })}</div>
                )}
                <label className="field co__wide">
                  <span>Notas del pedido <em>(opcional)</em></span>
                  <textarea rows="3" value={form.notes} onChange={set('notes')} />
                </label>
              </div>
              <p className="co__sub">El pago no se hace en esta página: confirmamos disponibilidad, envío y pago por WhatsApp.</p>
              <label className={`co__consent ${errors.consent ? 'has-error' : ''}`}>
                <input type="checkbox" checked={form.consent} onChange={set('consent')} />
                <span>
                  Autorizo el tratamiento de mis datos según la{' '}
                  <button type="button" onClick={() => openPolicy('privacidad')}>política de privacidad</button> y acepto los{' '}
                  <button type="button" onClick={() => openPolicy('terminos')}>términos</button> y las condiciones de{' '}
                  <button type="button" onClick={() => openPolicy('envios')}>envíos y devoluciones</button>.
                </span>
              </label>
              {errors.consent && <small className="co__err" role="alert">{errors.consent}</small>}
            </section>
          </div>

          <aside className="co__summary">
            <h2>Resumen</h2>
            <dl>
              <div><dt>Piezas</dt><dd>{count}</dd></div>
              <div><dt>Subtotal</dt><dd>{subtotal ? money.format(subtotal) : 'A confirmar'}</dd></div>
              <div><dt>Envío</dt><dd>A convenir</dd></div>
            </dl>
            <div className="co__total"><span>Total</span><b>{subtotal ? money.format(subtotal) : 'A confirmar'}</b></div>
            <button type="submit" className="co__send">Pedir por WhatsApp</button>
            <p className="co__hint">Se abrirá WhatsApp con tu pedido listo. No pagas nada en esta página.</p>
            <button type="button" className="co__clear" onClick={clear}>Vaciar bolsa</button>
          </aside>
        </form>
      )}
    </div>
  )
}
