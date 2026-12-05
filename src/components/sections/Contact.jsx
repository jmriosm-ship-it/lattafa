import Section from '../layout/Section'
import Button from '../ui/Button'
import Ornament from '../ui/Ornament'
import PhotoFrame from '../ui/PhotoFrame'
import { ClockIcon, PinIcon } from '../icons/Icons'
import useInView from '../../hooks/useInView'
import { LOCATION, STORE } from '../../data/site'
import { formatTime } from '../../lib/hours'
import { mapsUrl } from '../../lib/maps'
import { whatsappLink } from '../../lib/whatsapp'
import './Contact.css'

// Foto del local en arco + presentación de la tienda y contacto.
export default function Contact() {
  const [ref, seen] = useInView(0.2)
  const main = LOCATION.hours[0]

  return (
    <Section id="contacto">
      <div className="contact" ref={ref} data-visible={seen ? '' : undefined}>
        <PhotoFrame className="contact__photo" />

        <div className="contact__body">
          <p className="eyebrow">Nuestra tienda</p>
          <h2 className="contact__title">¿Buscas algo en especial?</h2>
          <Ornament className="contact__orn" />
          <p className="contact__about">{STORE.about}</p>

          <ul className="contact__info">
            <li><PinIcon /><span>{LOCATION.address}, {LOCATION.city}</span></li>
            <li><ClockIcon /><span>{main.label} · {formatTime(main.open)} – {formatTime(main.close)}</span></li>
          </ul>

          <div className="contact__cta">
            <Button href={whatsappLink()} external className="btn--attn">Hablar por WhatsApp</Button>
            <Button variant="ghost" href={mapsUrl} external>Cómo llegar</Button>
          </div>
        </div>
      </div>
    </Section>
  )
}
