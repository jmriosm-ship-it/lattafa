import { useRef } from 'react'
import ProductArt from '../icons/ProductArt'
import useDismiss from '../../hooks/useDismiss'
import { useCatalog } from '../../lib/catalog'
import './MegaMenu.css'

// Desplegable de "Colecciones": categorías en listas + dos productos destacados.
export default function MegaMenu({ onClose, onPick, onEnter, onLeave }) {
  const { menu: MEGA_MENU, featured } = useCatalog()
  const ref = useRef(null)
  useDismiss(ref, onClose)

  return (
    <div className="mega" ref={ref} onMouseEnter={onEnter} onMouseLeave={onLeave}>
      <div className="mega__box" role="menu" aria-label="Colecciones">
        <div className="mega__inner">
        {MEGA_MENU.map((group) => (
          <div className="mega__col" key={group.title}>
            <p className="mega__title">{group.title}</p>
            <ul>
              {group.items.map((item) => (
                <li key={item.label}>
                  <button type="button" role="menuitem" onClick={() => onPick(item.query)}>
                    <span>{item.label}</span>
                    <i aria-hidden="true">→</i>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div className="mega__featured">
          <p className="mega__title">Destacados</p>
          <div className="mega__cards">
            {featured.map((p) => (
              <button key={p.id} type="button" className="mega__card" onClick={() => onPick(p.name)}>
                <span className="mega__art arch">{p.photo ? <img className="mega__photo" src={p.photo} alt="" /> : <ProductArt type={p.type} className="mega__icon" />}</span>
                <span className="mega__name">{p.name}</span>
                <span className="mega__tag">{p.tag}</span>
              </button>
            ))}
          </div>
        </div>
        </div>
      </div>
    </div>
  )
}
