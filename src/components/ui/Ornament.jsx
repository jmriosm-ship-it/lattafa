import './Ornament.css'

// Divisor ornamental: líneas finas con rombo central, eco del arco del logo.
export default function Ornament({ className = '' }) {
  return (
    <svg className={`ornament ${className}`.trim()} viewBox="0 0 240 16" aria-hidden="true">
      <path d="M0 8h98M142 8h98" stroke="currentColor" strokeWidth="1" />
      <path d="M120 1l7 7-7 7-7-7z" fill="currentColor" />
      <circle cx="104" cy="8" r="2" fill="currentColor" />
      <circle cx="136" cy="8" r="2" fill="currentColor" />
    </svg>
  )
}
