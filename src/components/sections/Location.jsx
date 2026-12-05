import { useEffect, useState } from 'react'
import Section from '../layout/Section'
import SectionHeading from '../ui/SectionHeading'
import Button from '../ui/Button'
import useInView from '../../hooks/useInView'
import { LOCATION } from '../../data/site'
import { formatTime, getStatus } from '../../lib/hours'
import { mapsEmbedUrl, mapsUrl } from '../../lib/maps'
import './Location.css'


export default function Location() {
  const [ref, seen] = useInView(0.25)
  const [status, setStatus] = useState(() => getStatus(LOCATION.hours, LOCATION.timeZone))

  // Revisa si está abierto cada minuto.
  useEffect(() => {
    const id = setInterval(() => setStatus(getStatus(LOCATION.hours, LOCATION.timeZone)), 60000)
    return () => clearInterval(id)
  }, [])

  return (
    <Section id="ubicacion">
      <SectionHeading eyebrow="Ubicación" title="Visítanos." />
      <div className="loc" ref={ref} data-visible={seen ? '' : undefined}>
        <div className="loc__map">
          <iframe
            className="loc__frame"
            title="Mapa de la ubicación de Lattafa"
            src={mapsEmbedUrl}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>

        <div className="loc__card">
          <span className={`loc__status ${status.open ? 'is-open' : ''}`}>
            <i aria-hidden="true" />
            {status.open ? 'Abierto ahora' : 'Cerrado ahora'}
          </span>
          <h3>Nuestra tienda</h3>
          <p className="loc__addr">{LOCATION.address}, {LOCATION.city}</p>

          <ul className="loc__hours">
            {LOCATION.hours.map((g, i) => (
              <li key={g.label} className={i === status.todayIndex ? 'is-today' : ''}>
                <span>{g.label}</span>
                <span>{formatTime(g.open)} – {formatTime(g.close)}</span>
              </li>
            ))}
          </ul>

          <Button size="sm" href={mapsUrl} external>Cómo llegar</Button>
        </div>
      </div>
    </Section>
  )
}
