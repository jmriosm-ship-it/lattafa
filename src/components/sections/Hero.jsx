import Button from '../ui/Button'
import Ornament from '../ui/Ornament'
import { SITE } from '../../data/site'
import './Hero.css'

export default function Hero() {
  return (
    <section id="inicio" className="hero">
      <div className="hero__glow" aria-hidden="true" />
      <img
        className="hero__logo"
        src="/logo.webp"
        alt={`${SITE.name} — ${SITE.tagline}`}
        width="420"
        height="420"
      />
      <Ornament />
      <h1>
        El lujo del Oriente,
        <br />
        <em>en tu muñeca y en tu piel.</em>
      </h1>
      <p className="hero__sub">
        Fragancias árabes de larga duración y relojes con carácter. Elegidos para quienes dejan huella.
      </p>
      <div className="hero__cta">
        <Button href="#catalogo">Ver catálogo</Button>
        <Button variant="ghost" href="#colecciones">Explorar colecciones</Button>
      </div>
    </section>
  )
}
