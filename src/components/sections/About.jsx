import Section from '../layout/Section'
import SectionHeading from '../ui/SectionHeading'
import ValueIcon from '../icons/ValueIcon'
import useInView from '../../hooks/useInView'
import { MANIFESTO, VALUES } from '../../data/site'
import './About.css'

// Manifiesto que se escribe palabra por palabra + tres valores con íconos que se dibujan.
export default function About() {
  const [ref, seen] = useInView(0.25)
  const words = MANIFESTO.text.split(' ')

  return (
    <Section id="nosotros">
      <SectionHeading eyebrow="Nosotros" title="Detalles que se sienten." />

      <div ref={ref} className="about" data-visible={seen ? '' : undefined}>
        <p className="about__manifesto" aria-label={MANIFESTO.text}>
          {words.map((w, i) => (
            <span
              key={i}
              aria-hidden="true"
              className={`about__word ${MANIFESTO.highlight.includes(w) ? 'is-gold' : ''}`}
              style={{ '--d': `${i * 90}ms` }}
            >
              {w}{' '}
            </span>
          ))}
        </p>

        <div className="values">
          {VALUES.map((v, i) => (
            <div className="value" key={v.title} style={{ '--i': i }}>
              <ValueIcon name={v.icon} className="value__icon" />
              <h3>{v.title}</h3>
              <p>{v.text}</p>
            </div>
          ))}
        </div>
      </div>
    </Section>
  )
}
