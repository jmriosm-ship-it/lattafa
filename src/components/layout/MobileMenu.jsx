import { useRef, useState } from 'react'
import useDismiss from '../../hooks/useDismiss'
import { NAV_LINKS } from '../../data/site'
import { useCatalog } from '../../lib/catalog'
import { whatsappLink } from '../../lib/whatsapp'
import './MobileMenu.css'

// Menú de celular: enlaces de la barra y "Colecciones" desplegable con sus categorías.
export default function MobileMenu({ onClose, onPick }) {
  const { menu: MEGA_MENU } = useCatalog()
  const ref = useRef(null)
  const [open, setOpen] = useState(false)
  useDismiss(ref, onClose)

  return (
    <nav className="mmenu" ref={ref} aria-label="Menú">
      <ul>
        {NAV_LINKS.map((l, i) =>
          l.href === '#colecciones' ? (
            <li key={l.href} style={{ '--i': i }}>
              <button type="button" className="mmenu__row" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
                {l.label}
                <svg viewBox="0 0 10 6" width="12" height="8" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M1 1l4 4 4-4" /></svg>
              </button>
              <div className="mmenu__sub" data-open={open ? '' : undefined}>
                <div>
                  {MEGA_MENU.map((g) => (
                    <div key={g.title} className="mmenu__group">
                      <p>{g.title}</p>
                      <ul>
                        {g.items.map((item) => (
                          <li key={item.label}>
                            <button type="button" onClick={() => onPick(item.query)}>{item.label}<i aria-hidden="true">→</i></button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </li>
          ) : (
            <li key={l.href} style={{ '--i': i }}>
              <a className="mmenu__row" href={l.href} onClick={onClose}>{l.label}</a>
            </li>
          ),
        )}
      </ul>
      <a className="mmenu__wa btn--attn" href={whatsappLink()} target="_blank" rel="noreferrer">Escribir por WhatsApp</a>
    </nav>
  )
}
