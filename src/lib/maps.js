import { LOCATION } from '../data/site'

// Enlace de Google Maps compartido por el dueño (Centro Comercial City Gold, Ocaña).
export const mapsUrl = 'https://maps.app.goo.gl/q5KxG8XGuCy7PsCp6'

// Mapa incrustado centrado en las coordenadas del centro comercial.
export const mapsEmbedUrl = `https://maps.google.com/maps?q=${LOCATION.coords.lat},${LOCATION.coords.lng}&z=17&hl=es&output=embed`
