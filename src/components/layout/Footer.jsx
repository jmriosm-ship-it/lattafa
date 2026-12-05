import { useEffect, useState } from 'react'
import GoldBand from '../ui/GoldBand'
import useInView from '../../hooks/useInView'
import Presence from '../ui/Presence'
import PolicyModal from './PolicyModal'
import { SOCIAL_ICONS, WhatsappIcon } from '../icons/Icons'
import { BUSINESS, LOCATION, NAV_LINKS, SITE, STORE, TRUST } from '../../data/site'
import { POLICIES } from '../../data/policies'
import { formatTime } from '../../lib/hours'
import { whatsappLink } from '../../lib/whatsapp'
import './Footer.css'

export default function Footer() {
  // Solo se muestran las redes que tienen enlace.
  const [ref, seen] = useInView(0.1)
  const socials = STORE.socials.filter((s) => s.href)

  // `openId` abre la ventana; `shownId` conserva el contenido mientras corre la animación de salida.
  const [openId, setOpenId] = useState(null)
  const [shownId, setShownId] = useState(null)
  const open = (id) => {
    setShownId(id)
    setOpenId(id)
  }
  // Otras páginas (ej. el pedido) piden abrir una política con el evento 'open-policy'.
  useEffect(() => {
    const onOpen = (e) => {
      setShownId(e.detail)
      setOpenId(e.detail)
    }
    window.addEventListener('open-policy', onOpen)
    return () => window.removeEventListener('open-policy', onOpen)
  }, [])
  const shown = POLICIES.find((p) => p.id === shownId)

  return (
    <footer className="footer" ref={ref} data-visible={seen ? '' : undefined}>
      <div className="footer__grid">
        <div className="footer__brand">
          <p className="footer__name">{SITE.name}</p>
          <p>{SITE.tagline}. Fragancias árabes y relojes con carácter.</p>
          <div className="footer__social">
            <a href={whatsappLink()} target="_blank" rel="noreferrer" aria-label="WhatsApp"><WhatsappIcon /></a>
            {socials.map((s) => {
              const Icon = SOCIAL_ICONS[s.key]
              return (
                <a key={s.key} href={s.href} target="_blank" rel="noreferrer" aria-label={s.label}><Icon /></a>
              )
            })}
          </div>
        </div>

        <nav className="footer__col" aria-label="Explorar">
          <h4>Explorar</h4>
          <ul>
            {NAV_LINKS.map((l) => (
              <li key={l.href}><a href={l.href}>{l.label}</a></li>
            ))}
          </ul>
        </nav>

        <div className="footer__col">
          <h4>Visítanos</h4>
          <ul>
            <li>{LOCATION.address}</li>
            <li>{LOCATION.city}</li>
            {LOCATION.hours.map((g) => (
              <li key={g.label} className="footer__hours">
                {g.label}<br />{formatTime(g.open)} – {formatTime(g.close)}
              </li>
            ))}
          </ul>
        </div>

      </div>

      <GoldBand items={TRUST} />

      <a href="#inicio" className="footer__mark" aria-label={`${SITE.name}, volver al inicio`}>{SITE.name}</a>

      <div className="footer__legal">
        <div className="footer__pay" aria-label="Medios de pago">
          <span className="footer__pay-label">Medios de pago</span>
          <ul>
            {BUSINESS.payments.map((p) => (
              <li key={p.name} style={{ '--i': BUSINESS.payments.indexOf(p) }}>
                {p.logo ? <img src={p.logo} alt={p.name} height="20" /> : p.name}
              </li>
            ))}
          </ul>
        </div>
        <nav className="footer__policies" aria-label="Políticas">
          {POLICIES.map((p) => (
            <button key={p.id} type="button" onClick={() => open(p.id)}>{p.title}</button>
          ))}
        </nav>
        <p className="footer__copy">© {new Date().getFullYear()} {SITE.name} · {SITE.tagline}</p>
      </div>

      <Presence show={openId !== null}>
        {shown && <PolicyModal policy={shown} onClose={() => setOpenId(null)} />}
      </Presence>
    </footer>
  )
}
