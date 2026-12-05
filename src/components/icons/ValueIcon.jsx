// Íconos de línea dorada que se trazan al aparecer. pathLength=1 normaliza el trazo.
const PATHS = {
  shield: ['M20 4l13 5v9c0 9-6 15-13 18C13 33 7 27 7 18V9z', 'M14 20l5 5 9-10'],
  hourglass: ['M11 6h18M11 34h18', 'M13 6c0 9 14 9 14 14s-14 5-14 14M27 6c0 9-14 9-14 14s14 5 14 14'],
  chat: ['M6 8h28v18H18l-8 7v-7H6z', 'M13 15h14M13 20h9'],
}

export default function ValueIcon({ name, className = '' }) {
  return (
    <svg className={className} viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {PATHS[name].map((d, i) => (
        <path key={i} className="vicon__path" d={d} pathLength="1" style={{ '--n': i }} />
      ))}
    </svg>
  )
}
