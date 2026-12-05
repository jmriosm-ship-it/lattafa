import { useCallback, useEffect, useRef, useState } from 'react'
import { NAV_LINKS, SITE, TRUST } from '../../data/site'
import { whatsappLink } from '../../lib/whatsapp'
import useCart from '../../hooks/useCart'
import Presence from '../ui/Presence'
import SearchPanel from './SearchPanel'
import CartPanel from './CartPanel'
import MegaMenu from './MegaMenu'
import MobileMenu from './MobileMenu'
import './Navbar.css'

// Resalta el enlace de la sección que está a la vista.
function useActiveSection(ids) {
  const [active, setActive] = useState('')
  useEffect(() => {
    const sections = ['inicio', ...ids].map((id) => document.getElementById(id)).filter(Boolean)
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(e.target.id === 'inicio' ? '' : e.target.id))
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    sections.forEach((s) => observer.observe(s))
    return () => observer.disconnect()
  }, [ids])
  return active
}

const SECTION_IDS = NAV_LINKS.map((l) => l.href.slice(1))
const LEFT = NAV_LINKS.slice(0, 3)
const RIGHT = NAV_LINKS.slice(3)

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
      <g className="search__glass"><circle cx="11" cy="11" r="6.5" /><path d="M20 20l-4.2-4.2" /></g>
    </svg>
  )
}

// Bolsa: el asa se levanta al abrir y todo rebota al añadir un producto.
function BagIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path className="bag__body" d="M5 8h14l-1 12H6L5 8z" />
      <path className="bag__handle" d="M9 8V7a3 3 0 0 1 6 0v1" />
    </svg>
  )
}

function WhatsappIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <g className="wa__bubble"><path d="M3 21l1.7-5A8.5 8.5 0 1 1 8 19.3L3 21z" />
      <path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-.8.8c-.8-.4-1.600-1.200-2-2l.8-.8-1-2L9 9.500z" /></g>
    </svg>
  )
}

export default function Navbar({ onSearch, onCheckout }) {
  const active = useActiveSection(SECTION_IDS)
  const { count, bump } = useCart()
  const [panel, setPanel] = useState(null) // null | 'search' | 'bag' | 'mega' | 'menu'
  const closeTimer = useRef(null)
  const close = useCallback(() => setPanel(null), [])
  const toggle = (name) => setPanel((p) => (p === name ? null : name))

  // El menú "Colecciones" se abre al pasar el mouse y se cierra con un pequeño retraso.
  const openMega = () => {
    clearTimeout(closeTimer.current)
    setPanel('mega')
  }
  const scheduleCloseMega = () => {
    clearTimeout(closeTimer.current)
    closeTimer.current = setTimeout(() => setPanel((p) => (p === 'mega' ? null : p)), 160)
  }

  const link = (l) =>
    l.href === '#colecciones' ? (
      <a
        key={l.href}
        href={l.href}
        className={`nav__mega ${active === 'colecciones' || panel === 'mega' ? 'is-active' : ''}`}
        data-panel-toggle
        aria-haspopup="menu"
        aria-expanded={panel === 'mega'}
        onMouseEnter={openMega}
        onMouseLeave={scheduleCloseMega}
        onClick={(e) => {
          e.preventDefault()
          toggle('mega')
        }}
      >
        {l.label}
        <svg viewBox="0 0 10 6" width="9" height="6" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M1 1l4 4 4-4" />
        </svg>
      </a>
    ) : (
      <a
        key={l.href}
        href={l.href}
        className={active === l.href.slice(1) ? 'is-active' : ''}
        aria-current={active === l.href.slice(1) ? 'true' : undefined}
      >
        {l.label}
      </a>
    )

  return (
    <header className="nav">
      <div className="nav__trust" role="note">{TRUST.slice(0, 2).join(' · ')}</div>
      <div className="nav__bar">
        <button
          type="button"
          className={`nav__burger ${panel === 'menu' ? 'is-open' : ''}`}
          data-panel-toggle
          aria-label="Menú"
          aria-expanded={panel === 'menu'}
          onClick={() => toggle('menu')}
        >
          <span /><span /><span />
        </button>
        <nav className="nav__side" aria-label="Principal">{LEFT.map(link)}</nav>

        <a href="#inicio" className="nav__brand" aria-label={`${SITE.name} inicio`}>
          <img src="/logo.webp" alt="" width="36" height="36" />
          <span>{SITE.name}</span>
        </a>

        <div className="nav__side nav__side--right">
          {RIGHT.map(link)}
          <button
            type="button"
            className="nav__icon nav__search"
            data-panel-toggle
            aria-label="Buscar en el catálogo"
            aria-expanded={panel === 'search'}
            onClick={() => toggle('search')}
          >
            <SearchIcon />
          </button>
          <button
            type="button"
            className={`nav__icon nav__bag ${panel === 'bag' ? 'is-open' : ''}`}
            data-panel-toggle
            aria-label={`Abrir bolsa, ${count} ${count === 1 ? 'producto' : 'productos'}`}
            aria-expanded={panel === 'bag'}
            onClick={() => toggle('bag')}
          >
            <span key={bump} className={`bag__icon ${bump ? 'is-bump' : ''}`}><BagIcon /></span>
            {count > 0 && <span key={`b${count}`} className="bag__badge">{count}</span>}
          </button>
          <a className="nav__icon nav__wa" href={whatsappLink()} target="_blank" rel="noreferrer" aria-label="Escribir por WhatsApp"><WhatsappIcon /></a>
        </div>
      </div>

      <Presence show={panel === 'search'}>
        <SearchPanel
          onClose={close}
          onSubmit={(q) => {
            close()
            onSearch(q)
          }}
        />
      </Presence>
      <Presence show={panel === 'mega'}>
        <MegaMenu
          onClose={close}
          onEnter={openMega}
          onLeave={scheduleCloseMega}
          onPick={(q) => {
            close()
            onSearch(q)
          }}
        />
      </Presence>
      <Presence show={panel === 'menu'}>
        <MobileMenu
          onClose={close}
          onPick={(q) => {
            close()
            onSearch(q)
          }}
        />
      </Presence>
      <Presence show={panel === 'bag'}>
        <CartPanel onClose={close} onCheckout={onCheckout} />
      </Presence>
    </header>
  )
}
