import Section from '../layout/Section'
import SectionHeading from '../ui/SectionHeading'
import useInView from '../../hooks/useInView'
import { PAY_CARDS } from '../../data/site'
import './Payments.css'

const ICONS = {
  percent: <><path d="M6 18L18 6" /><circle cx="7.5" cy="7.5" r="2" /><circle cx="16.5" cy="16.5" r="2" /></>,
  card: <><rect x="3" y="6" width="18" height="12" rx="2" /><path d="M3 10h18M7 15h3" /></>,
  bolt: <path d="M13 3L5 13h6l-1 8 8-10h-6l1-8z" />,
  clock: <><circle cx="12" cy="12" r="8" /><path d="M12 8v4l3 2" /></>,
}

// Formas de pago: cuatro tarjetas que suben en cascada.
export default function Payments() {
  const [ref, seen] = useInView()
  return (
    <Section id="pagos">
      <SectionHeading eyebrow="Formas de pago" title="Compra como prefieras." />
      <div className="pay" ref={ref} data-visible={seen ? '' : undefined}>
        {PAY_CARDS.map((c, i) => (
          <article className="pay__card" key={c.title} style={{ '--i': i }}>
            <span className="pay__icon">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICONS[c.icon]}</svg>
            </span>
            <h3>{c.title}</h3>
            <p>{c.text}</p>
          </article>
        ))}
      </div>
    </Section>
  )
}
