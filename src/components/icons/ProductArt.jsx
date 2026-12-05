import Bottle from './Bottle'
import Watch from './Watch'

// Ilustración provisional por tipo de producto. Se sustituye por fotos reales.
export default function ProductArt({ type, className }) {
  return type === 'perfume' ? <Bottle className={className} /> : <Watch className={className} />
}
