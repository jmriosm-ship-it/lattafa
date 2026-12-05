import { useRef } from 'react'
import Button from '../ui/Button'
import useCart from '../../hooks/useCart'
import useDismiss from '../../hooks/useDismiss'
import { money } from '../../lib/cart'
import './CartPanel.css'

// Panel de la bolsa: lista, cantidades y pedido por WhatsApp.
export default function CartPanel({ onClose, onCheckout }) {
  const ref = useRef(null)
  const { items, count, setQty, remove, clear } = useCart()
  useDismiss(ref, onClose)

  return (
    <div className="cart" ref={ref} role="dialog" aria-label="Tu bolsa">
      <div className="cart__head">
        <h3>Tu bolsa</h3>
        {count > 0 && <button type="button" className="cart__clear" onClick={clear}>Vaciar</button>}
      </div>

      {items.length === 0 ? (
        <div className="cart__empty">
          <p>Tu bolsa está vacía.</p>
          <Button variant="ghost" size="sm" href="#catalogo" onClick={onClose}>Ver catálogo</Button>
        </div>
      ) : (
        <>
          <ul className="cart__list">
            {items.map(({ product, qty }) => (
              <li key={product.id}>
                <div className="cart__info">
                  <span className="cart__name">{product.name}</span>
                  <span className="cart__meta">{product.type === 'perfume' ? 'Perfume' : 'Reloj'}{product.price ? ` · ${money.format(product.price)}` : ''}</span>
                </div>
                <div className="cart__qty">
                  <button type="button" aria-label={`Quitar uno de ${product.name}`} onClick={() => setQty(product.id, qty - 1)}>−</button>
                  <span aria-live="polite">{qty}</span>
                  <button type="button" aria-label={`Añadir uno de ${product.name}`} onClick={() => setQty(product.id, qty + 1)}>+</button>
                </div>
                <button type="button" className="cart__remove" aria-label={`Eliminar ${product.name}`} onClick={() => remove(product.id)}>×</button>
              </li>
            ))}
          </ul>
          <Button
            className="cart__cta btn--attn"
            onClick={() => {
              onClose()
              onCheckout()
            }}
          >
            Finalizar pedido
          </Button>
        </>
      )}
    </div>
  )
}
