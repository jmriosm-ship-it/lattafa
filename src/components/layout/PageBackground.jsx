import './PageBackground.css'

// Partículas con valores fijos (generadas una vez, sin aleatoriedad en cada render).
const seeded = (n) => {
  const x = Math.sin(n * 9301 + 49297) * 233280
  return x - Math.floor(x)
}

const DUST = Array.from({ length: 26 }, (_, i) => ({
  left: `${Math.round(seeded(i + 1) * 100)}%`,
  size: 1 + seeded(i + 40) * 1.8,
  duration: 9 + seeded(i + 80) * 9,
  delay: -seeded(i + 120) * 18,
  drift: Math.round((seeded(i + 160) - 0.5) * 60),
}))

// Fondo de toda la página: fijo detrás del contenido. Polvo dorado ascendente + destello lento.
export default function PageBackground() {
  return (
    <div className="pbg" aria-hidden="true">
      <div className="pbg__glow" />
      <div className="pbg__sweep" />
      {DUST.map((d, i) => (
        <span
          key={i}
          className="pbg__dust"
          style={{
            left: d.left,
            width: d.size,
            height: d.size,
            animationDuration: `${d.duration}s`,
            animationDelay: `${d.delay}s`,
            '--drift': `${d.drift}px`,
          }}
        />
      ))}
    </div>
  )
}
