// Conexión con Supabase (base de datos, usuarios y fotos del panel de administración).
// Las claves van en el archivo .env (ver .env.example). Sin ellas no pasa nada: el panel funciona en "modo de prueba"
// guardando en el navegador y la tienda usa los productos de src/data/site.js.
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

export const hasBackend = Boolean(url && key)
export const anonKey = key

// Las fotos de la tienda pueden salir por un proxy con caché de Cloudflare (workers/img-proxy.js)
// para no gastar el tráfico de Supabase. Se activa con VITE_IMG_HOST (ej. https://img.lattafarp.com);
// sin esa variable las fotos se piden directo a Supabase, como antes.
const imgHost = import.meta.env.VITE_IMG_HOST?.replace(/\/$/, '')
const storagePrefix = url ? `${url}/storage/v1/object/public/` : ''
export const imgUrl = (u) => (imgHost && storagePrefix && typeof u === 'string' && u.startsWith(storagePrefix) ? `${imgHost}/${u.slice(storagePrefix.length)}` : u)
// Cambia todas las direcciones de fotos de Supabase que haya dentro de un objeto. Solo para mostrar: no toca la base de datos.
export const proxify = (data) => (imgHost && storagePrefix ? JSON.parse(JSON.stringify(data).split(storagePrefix).join(`${imgHost}/`)) : data)

let client
// La librería se carga solo cuando hay claves, para no pesar en una tienda sin base de datos.
export async function getClient() {
  if (!hasBackend) return null
  if (!client) {
    const { createClient } = await import('@supabase/supabase-js')
    client = createClient(url, key)
  }
  return client
}
