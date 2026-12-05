import { useMemo, useState } from 'react'
import { CartContext } from './cart-context'

// Bolsa de compras: items = [{ product, qty }]. `bump` cambia en cada alta para animar el ícono.
export default function CartProvider({ children }) {
  const [items, setItems] = useState([])
  const [bump, setBump] = useState(0)

  const value = useMemo(
    () => ({
      items,
      bump,
      count: items.reduce((n, i) => n + i.qty, 0),
      add: (product, qty = 1) => {
        setItems((prev) =>
          prev.some((i) => i.product.id === product.id)
            ? prev.map((i) => (i.product.id === product.id ? { ...i, qty: i.qty + qty } : i))
            : [...prev, { product, qty }],
        )
        setBump((b) => b + 1)
      },
      setQty: (id, qty) =>
        setItems((prev) =>
          qty < 1 ? prev.filter((i) => i.product.id !== id) : prev.map((i) => (i.product.id === id ? { ...i, qty } : i)),
        ),
      remove: (id) => setItems((prev) => prev.filter((i) => i.product.id !== id)),
      clear: () => setItems([]),
    }),
    [items, bump],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
