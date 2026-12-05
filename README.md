# Lattafa — Perfumería y Relojería

Tienda hecha con React + Vite. Los pedidos se envían por WhatsApp al dueño (sin pasarela de pago).

## Cómo correrla

Necesitas [Node.js](https://nodejs.org) 20 o superior.

```bash
npm install
npm run dev
```

Abre la dirección que muestra la terminal (normalmente `http://localhost:5173/`).

## Dónde cambiar cada cosa

| Qué | Dónde |
| --- | --- |
| WhatsApp, dirección, horario, redes, pagos | `src/data/site.js` |
| Productos de ejemplo (si no hay base de datos) | `src/data/site.js` y `src/data/details.js` |
| Políticas (privacidad, envíos…) | `src/data/policies.js` |
| Fotos y logo | `public/` |

## Panel de administración (`/admin`)

Entra a `/admin` (en local: `http://localhost:5173/admin`). Tiene tres pestañas:

- **Productos:** perfumes y relojes con tamaños y precios, descripción, ficha técnica, fotos con **recorte**, vista **3D** (caja o reloj) y **frasco en 3D** con seis vistas recortadas por contorno.
- **Categorías:** las del menú "Colecciones". Para meter un producto en una categoría se marca al editarlo.
- **Ofertas:** descuento en % con fecha de fin opcional (se quita sola).

### Modo de prueba (sin Supabase)

Si no hay claves en `.env`, el panel guarda en el navegador y **solo lo ve quien lo crea**. Sirve para probar.

### Conectar Supabase (para que lo vea todo el mundo)

1. Crea un proyecto en [Supabase](https://supabase.com).
2. En **SQL Editor** pega todo `supabase/lattafa.sql` y pulsa **Run** (se puede correr otra vez sin problema).
3. En **Authentication > Users** crea el usuario del dueño (correo y contraseña).
4. En el SQL Editor corre esta línea, cambiando el correo, para volverlo administrador:
   `insert into public.lattafa_admins (user_id) select id from auth.users where email = 'correo-del-dueno@gmail.com' on conflict do nothing;`
5. Copia `.env.example` como `.env` y pon la **URL** y la clave **anon** (Supabase > Project Settings > API). Nunca la `service_role`.
6. Reinicia `npm run dev`. Entra a `/admin`, inicia sesión y, si está vacío, pulsa **Cargar los productos actuales**.
7. Para la web publicada, pon esas dos mismas variables (`VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`) en el hosting y vuelve a desplegar: las claves se incluyen al compilar.

Las fotos que se suben desde el panel van a la carpeta pública `lattafa` de Supabase Storage; en la base solo se guarda su dirección.

**Al publicar:** el hosting debe mandar `/admin` a la misma página de la tienda (aplicación de una sola página); en Cloudflare Pages esto pasa solo si no existe `404.html`.

Mientras la base esté vacía, la tienda muestra los productos de `src/data/site.js`.
