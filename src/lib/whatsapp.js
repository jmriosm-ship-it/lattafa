import { SITE } from '../data/site'

export function whatsappLink(message) {
  const base = `https://wa.me/${SITE.whatsapp}`
  return message ? `${base}?text=${encodeURIComponent(message)}` : base
}
