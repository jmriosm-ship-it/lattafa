// Íconos de línea simples (24x24) que heredan el color del texto.
const base = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }

export const PinIcon = (p) => (
  <svg {...base} {...p}><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21z" /><circle cx="12" cy="9.500" r="2.500" /></svg>
)
export const ClockIcon = (p) => (
  <svg {...base} {...p}><circle cx="12" cy="12" r="8.500" /><path d="M12 7.500V12l3 2" /></svg>
)
export const CameraIcon = (p) => (
  <svg {...base} {...p}><path d="M4 8h3l1.500-2h7L17 8h3v11H4z" /><circle cx="12" cy="13" r="3.500" /></svg>
)
export const InstagramIcon = (p) => (
  <svg {...base} {...p}><rect x="4" y="4" width="16" height="16" rx="5" /><circle cx="12" cy="12" r="3.600" /><circle cx="16.800" cy="7.200" r=".600" /></svg>
)
export const FacebookIcon = (p) => (
  <svg {...base} {...p}><path d="M14 8h2.500V4.500H14C11.800 4.500 10.500 6 10.500 8.200V10H8v3.500h2.500V20H14v-6.500h2.500L17 10h-3V8.600c0-.4.200-.6 0-.6z" /></svg>
)
export const TiktokIcon = (p) => (
  <svg {...base} {...p}><path d="M14 4v10.500a3.500 3.500 0 1 1-3.500-3.500M14 4c.4 2.400 2 3.800 4.500 4" /></svg>
)
export const WhatsappIcon = (p) => (
  <svg {...base} {...p}><path d="M3 21l1.700-5A8.500 8.500 0 1 1 8 19.300L3 21z" /><path d="M9 9.500c0 3 2.500 5.500 5.500 5.500l1-1.500-2-1-.8.8c-.8-.4-1.600-1.200-2-2l.8-.8-1-2L9 9.500z" /></svg>
)

export const SOCIAL_ICONS = { instagram: InstagramIcon, facebook: FacebookIcon, tiktok: TiktokIcon }
