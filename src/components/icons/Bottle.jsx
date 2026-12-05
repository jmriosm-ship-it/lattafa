import { useId } from 'react'

export default function Bottle({ className = '' }) {
  const gid = useId()
  return (
    <svg viewBox="0 0 120 160" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff1b8" />
          <stop offset=".5" stopColor="#d4a62a" />
          <stop offset="1" stopColor="#8a6a14" />
        </linearGradient>
      </defs>
      <rect x="48" y="8" width="24" height="22" rx="4" fill={`url(#${gid})`} />
      <rect x="54" y="30" width="12" height="10" fill="#8a6a14" />
      <rect x="22" y="40" width="76" height="112" rx="14" fill="none" stroke={`url(#${gid})`} strokeWidth="2.5" />
      <rect x="36" y="78" width="48" height="34" rx="3" fill="none" stroke={`url(#${gid})`} strokeWidth="1.2" opacity=".7" />
      <path d="M30 56h10" stroke="#f5d56a" strokeWidth="2" strokeLinecap="round" opacity=".6" />
    </svg>
  )
}
