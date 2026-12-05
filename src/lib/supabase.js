// Conexión con Supabase (base de datos, usuarios y fotos del panel de administración).
// Las claves van en el archivo .env (ver .env.example). Sin ellas no pasa nada: el panel funciona en "modo de prueba"
// guardando en el navegador y la tienda usa los productos de src/data/site.js.
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

export const hasBackend = Boolean(url && key)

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
