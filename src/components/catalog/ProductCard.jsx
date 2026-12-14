import { useEffect, useRef, useState } from 'react'
import Button from '../ui/Button'
import ProductArt from '../icons/ProductArt'
import useCart from '../../hooks/useCart'
import { whatsappLink } from '../../lib/whatsapp'
import { cartProduct, money } from '../../lib/cart'
import { useCatalog } from '../../lib/catalog'
import './ProductCard.css'

export default function ProductCard({ product, index = 0, onOpen }) {
  const { type, name, note, tag } = product
  const { add } = useCart()
  const { details } = useCatalog()
  const sizes = details[product.id]?.sizes ?? []
  const last = sizes[sizes.length - 1]
  const price = last ? last.price : null
  const [added, setAdded] = useState(false)
  const timer = useRef(null)

  useEffect(() => () => clearTimeout(timer.current), [])

  const handleAdd = () => {
    add(cartProduct(product))
    setAdded(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setAdded(false), 1400)
  }

  return (
    <article className="card" style={{ '--i': index }}>
      <div
        className={`card__media arch ${product.photo ? 'has-photo' : ''}`}
        style={product.photo ? { '--photo': `url(${product.photo})` } : undefined}
        onClick={() => onOpen?.(product)}
      >
        {product.photo ? (
          <img className="card__photo" src={product.photo} alt={name} loading="lazy" />
        ) : (
          <ProductArt type={type} className="card__art" />
        )}
        {price && <div className="card__overlay">
          <button type="button" className={`card__add ${added ? 'is-added' : ''}`} onClick={(e) => {
              e.stopPropagation()
              handleAdd()
            }}>
            {added ? 'Añadido ✓' : 'Añadir a la bolsa'}
          </button>
        </div>}
      </div>
      <p className="card__tag">{tag}</p>
      <h3>
        {onOpen ? <button type="button" className="card__open" onClick={() => onOpen(product)}>{name}</button> : name}
      </h3>
      <p className="card__note">{note}</p>
      {price ? (
        <p className="card__price">
          {last.was && <s>{money.format(last.was)}</s>}
          {money.format(price)}
          {product.discount > 0 && <em className="card__off">-{product.discount}%</em>}
        </p>
      ) : (
        <p className="card__price">Consultar precio</p>
      )}
      <div className="card__actions">
        <Button variant="link" href={whatsappLink(price ? `Hola, quiero información de ${name}` : `Hola, quiero saber el precio de ${name}`)} external>
          Consultar
        </Button>
      </div>
    </article>
  )
}
