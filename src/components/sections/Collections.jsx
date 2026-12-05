import Section from '../layout/Section'
import SectionHeading from '../ui/SectionHeading'
import ProductArt from '../icons/ProductArt'
import { COLLECTIONS } from '../../data/site'
import { useCatalog } from '../../lib/catalog'
import useInView from '../../hooks/useInView'
import './Collections.css'

// Dos arcos grandes (forma del logo) con un riel dorado de categorías en el medio.
export default function Collections({ onPick }) {
  const [ref, seen] = useInView()
  const { menu, portals = {} } = useCatalog()
  const [perfumes, relojes] = menu

  const list = (group, side) => (
    <ul className={`rail__list rail__list--${side}`} aria-label={group.title}>
      <li className="rail__title" aria-hidden="true">{group.title}</li>
      {group.items.map((item, i) => (
        <li key={item.label} style={{ '--i': i }}>
          <button type="button" onClick={() => onPick(item.query)}>{item.label}</button>
        </li>
      ))}
    </ul>
  )

  return (
    <Section id="colecciones">
      <SectionHeading eyebrow="Colecciones" title="Dos mundos, una misma elegancia." />
      <div className="duo" ref={ref} data-visible={seen ? '' : undefined}>
        {COLLECTIONS.slice(0, 1).map((c) => portal({ ...c, photo: portals[c.type] || c.photo }, onPick))}

        <div className="rail">
          {list(perfumes, 'left')}
          <div className="rail__line" aria-hidden="true">
            <i className="rail__node rail__node--top" />
            <i className="rail__node rail__node--bottom" />
            <b className="rail__spark" />
          </div>
          {list(relojes, 'right')}
        </div>

        {COLLECTIONS.slice(1).map((c) => portal({ ...c, photo: portals[c.type] || c.photo }, onPick))}
      </div>
    </Section>
  )
}

// La tarjeta abre la categoría "Todos los perfumes / relojes".
function portal(c, onPick) {
  return (
    <a key={c.type} href="#catalogo" className="portal arch" onClick={(e) => {
      e.preventDefault()
      onPick(c.type)
    }}>
      {c.photo ? <img className="portal__photo" src={c.photo} alt="" loading="lazy" /> : <ProductArt type={c.type} className="portal__art" />}
      <div className="portal__text">
        <h3>{c.title}</h3>
        <p>{c.text}</p>
        <span className="portal__link">{c.cta}</span>
      </div>
    </a>
  )
}
