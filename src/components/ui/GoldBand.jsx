import './GoldBand.css'

// Banda dorada de confianza (B): texto pequeño, mayúsculas, mucho tracking.
export default function GoldBand({ items }) {
  return (
    <div className="band" role="note">
      {items.map((t) => (
        <span key={t}>{t}</span>
      ))}
    </div>
  )
}
