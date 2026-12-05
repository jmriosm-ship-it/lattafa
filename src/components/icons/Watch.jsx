import { useId } from 'react'

export default function Watch({ className = '' }) {
  const gid = useId()
  const fill = `url(#${gid})`
  return (
    <svg viewBox="0 0 120 160" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff1b8" />
          <stop offset=".5" stopColor="#d4a62a" />
          <stop offset="1" stopColor="#8a6a14" />
        </linearGradient>
      </defs>
      <rect x="40" y="4" width="40" height="40" rx="6" fill="none" stroke={fill} strokeWidth="2" />
      <rect x="40" y="116" width="40" height="40" rx="6" fill="none" stroke={fill} strokeWidth="2" />
      <circle cx="60" cy="80" r="40" fill="#0e0c08" stroke={fill} strokeWidth="3" />
      <circle cx="60" cy="80" r="32" fill="none" stroke="#8a6a14" strokeWidth="1" />
      <path d="M60 80V56M60 80l16 8" stroke={fill} strokeWidth="2.5" strokeLinecap="round" />
      {[0, 90, 180, 270].map((a) => (
        <rect key={a} x="59" y="50" width="2" height="5" fill="#f5d56a" transform={`rotate(${a} 60 80)`} />
      ))}
    </svg>
  )
}
