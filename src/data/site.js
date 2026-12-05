// Contenido y configuración del sitio. Editar aquí, no en los componentes.

export const SITE = {
  name: 'Lattafa',
  tagline: 'Perfumería y relojería',
  whatsapp: '573145581931', // con indicativo de país y sin "+"
  phone: '3145581931',
  email: 'andresjose-1992@hotmail.com', // TODO: confirmar (el mensaje original venía sin @)
  owner: 'Andrés José Acuña Carmona',
}

export const NAV_LINKS = [
  { href: '#colecciones', label: 'Colecciones' },
  { href: '#catalogo', label: 'Catálogo' },
  { href: '#nosotros', label: 'Nosotros' },
  { href: '#contacto', label: 'Contacto' },
  { href: '#ubicacion', label: 'Ubicación' },
]

export const COLLECTIONS = [
  {
    type: 'perfume',
    title: 'Perfumes',
    text: 'Orientales, amaderados y dulces. Aromas que duran todo el día.',
    cta: 'Ver perfumes →',
  },
  {
    type: 'reloj',
    title: 'Relojería',
    text: 'Piezas clásicas y modernas para cada ocasión y cada muñeca.',
    cta: 'Ver relojes →',
  },
]

export const FILTERS = [
  { key: 'todos', label: 'Todos' },
  { key: 'perfume', label: 'Perfumes' },
  { key: 'reloj', label: 'Relojes' },
]

// `photo` (opcional): ruta de la foto en /public, ej. '/productos/clasico-dorado.webp'. Sin foto se muestra la ilustración.
export const PRODUCTS = []

export const VALUES = [
  { icon: 'shield', title: 'Autenticidad', text: 'Productos originales, con garantía y respaldo.' },
  { icon: 'hourglass', title: 'Duración', text: 'Fragancias de alta concentración que perduran.' },
  { icon: 'chat', title: 'Asesoría', text: 'Te ayudamos a elegir el aroma o reloj ideal.' },
]

export const TRUST = ['100% originales', 'Envíos a todo el país', 'Asesoría personalizada']

// Menú "Colecciones": cada ítem filtra el catálogo con su `query`.
export const MEGA_MENU = [
  {
    title: 'Perfumes',
    items: [
      { label: 'Para hombre', query: 'perfume hombre' },
      { label: 'Para mujer', query: 'perfume mujer' },
      { label: 'Unisex', query: 'unisex' },
      { label: 'Árabes', query: 'árabe' },
      { label: 'Todos los perfumes', query: 'perfume' },
    ],
  },
  {
    title: 'Relojería',
    items: [
      { label: 'Para hombre', query: 'reloj hombre' },
      { label: 'Para mujer', query: 'reloj mujer' },
      { label: 'Clásicos', query: 'clásico' },
      { label: 'Cronógrafos', query: 'cronógrafo' },
      { label: 'Automáticos', query: 'automático' },
      { label: 'Todos los relojes', query: 'reloj' },
    ],
  },
]

// Productos destacados del menú (ids de PRODUCTS).
export const MEGA_FEATURED = []

// Frase de marca de "Nosotros" (borrador: editar libremente). Las palabras en `highlight` salen en dorado.
export const MANIFESTO = {
  text: 'Cada frasco y cada reloj lleva una historia. Los elegimos para que se sientan en la piel y se noten en la muñeca.',
  highlight: ['piel', 'muñeca.'],
}

// Ubicación y horarios. TODO: poner la dirección, la ciudad, la zona horaria y los horarios reales.
// days: 0 = domingo ... 6 = sábado. Horas en formato 24 h "HH:MM".
export const LOCATION = {
  address: 'Centro Comercial City Gold, local 214',
  city: 'Ocaña, Norte de Santander',
  timeZone: 'America/Bogota',
  coords: { lat: 8.2362897, lng: -73.3530036 },
  hours: [
    { label: 'Lunes a sábado', days: [1, 2, 3, 4, 5, 6], open: '08:30', close: '18:30' },
    { label: 'Domingo y festivos', days: [0], open: '08:00', close: '12:00' },
  ],
}

// Presentación de la tienda, foto del local y redes sociales.
// TODO: `photo` = ruta de la foto en /public (ej. '/local.jpg'). Redes: pegar la URL; las vacías no se muestran.
export const STORE = {
  photo: '/local.webp',
  photoAlt: 'Fachada del local de Lattafa en el Centro Comercial City Gold',
  about: 'Somos una tienda de perfumería y relojería. Pasa por el local o escríbenos y te asesoramos para encontrar tu aroma o tu reloj ideal.',
  socials: [
    { key: 'instagram', label: 'Instagram', href: 'https://www.instagram.com/lattafa.rp' },
    { key: 'facebook', label: 'Facebook', href: 'https://www.facebook.com/share/19vf2oc9eB/' },
    { key: 'tiktok', label: 'TikTok', href: 'https://www.tiktok.com/@lattafa.rp' },
  ],
}

// Datos comerciales usados en pagos, envíos y políticas.
export const BUSINESS = {
  // `logo`: ruta en /public (ej. '/pagos/nequi.svg'). Si está vacío se muestra el nombre como sello.
  payments: [
    { name: 'Nequi', logo: '' },
    { name: 'Addi', logo: '' },
    { name: 'Sistecrédito', logo: '' },
    { name: 'Visa', logo: '' },
    { name: 'Mastercard', logo: '' },
    { name: 'Débito y crédito', logo: '' },
  ],
  carrier: 'Interrapidísimo (u otra transportadora que el cliente prefiera)',
  layaway: { amount: '$50.000', days: 15 },
}

// Tarjetas de la sección "Formas de pago".
export const PAY_CARDS = [
  { icon: 'percent', title: 'Sistecrédito y Addi', text: 'Compra en cuotas, sin tarjeta de crédito.' },
  { icon: 'card', title: 'Tarjetas', text: 'Todas las tarjetas de crédito y débito.' },
  { icon: 'bolt', title: 'Nequi', text: 'Pago inmediato desde tu celular.' },
  { icon: 'clock', title: 'Apartado', text: '$50.000 y lo reservamos 15 días.' },
]

