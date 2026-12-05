-- ============================================================
-- Lattafa: base de datos del panel de administración (/admin)
-- Cómo usarlo: en Supabase abre "SQL Editor", pega TODO este archivo y pulsa "Run".
-- Se puede correr más de una vez sin dañar nada.
-- Las tablas llevan el prefijo "lattafa_" para no chocar con otros proyectos si usas el mismo Supabase.
-- ============================================================

-- ---------- Tablas ----------

-- Categorías del menú "Colecciones" (Para hombre, Árabes, Cronógrafos…)
create table if not exists public.lattafa_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  type text not null check (type in ('perfume', 'reloj')),
  query text not null default '',          -- búsqueda que usa; vacío = el nombre
  sort integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Productos (perfumes y relojes)
create table if not exists public.lattafa_products (
  id bigint generated always as identity primary key,
  type text not null check (type in ('perfume', 'reloj')),
  name text not null,
  note text not null default '',           -- línea corta: marca · detalle
  tag text not null default '',            -- Hombre, Mujer, Unisex, Nuevo…
  keywords text not null default '',       -- palabras extra para la búsqueda
  categories text[] not null default '{}', -- nombres de las categorías marcadas
  photo text not null default '',          -- portada (dirección pública)
  photos text[] not null default '{}',     -- otras fotos
  sizes jsonb not null default '[]',       -- [{ "label": "100 ML", "price": 210000 }]
  description text not null default '',
  specs jsonb not null default '[]',       -- [["Marca","Lattafa"], …]
  accords text[] not null default '{}',
  active boolean not null default true,    -- false = oculto en la tienda
  featured boolean not null default false, -- destacado en el menú
  discount_percent integer check (discount_percent between 1 and 90),
  offer_ends_at timestamptz,               -- fin de la oferta (vacío = sin fecha)
  model3d jsonb not null default '{}',     -- caja o reloj en 3D
  bottle jsonb not null default '{}',      -- frasco en 3D
  created_at timestamptz not null default now()
);

-- Quiénes son administradores (los dueños)
create table if not exists public.lattafa_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

-- ---------- Quién es administrador ----------
create or replace function public.lattafa_is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (select 1 from public.lattafa_admins where user_id = auth.uid());
$$;

-- ---------- Permisos de acceso (Supabase ya no los da solos en proyectos nuevos) ----------
-- Los permisos solo abren la puerta: lo que cada quien puede ver o cambiar lo deciden las reglas de seguridad de abajo.
grant usage on schema public to anon, authenticated;
grant select on public.lattafa_categories, public.lattafa_products to anon, authenticated;
grant insert, update, delete on public.lattafa_categories, public.lattafa_products to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant execute on function public.lattafa_is_admin() to anon, authenticated;

-- ---------- Seguridad: todos pueden VER lo visible, solo los administradores pueden CAMBIAR ----------
alter table public.lattafa_categories enable row level security;
alter table public.lattafa_products enable row level security;
alter table public.lattafa_admins enable row level security;

drop policy if exists "ver categorias lattafa" on public.lattafa_categories;
create policy "ver categorias lattafa" on public.lattafa_categories for select
  using (active or public.lattafa_is_admin());
drop policy if exists "admin categorias lattafa" on public.lattafa_categories;
create policy "admin categorias lattafa" on public.lattafa_categories for all to authenticated
  using (public.lattafa_is_admin()) with check (public.lattafa_is_admin());

drop policy if exists "ver productos lattafa" on public.lattafa_products;
create policy "ver productos lattafa" on public.lattafa_products for select
  using (active or public.lattafa_is_admin());
drop policy if exists "admin productos lattafa" on public.lattafa_products;
create policy "admin productos lattafa" on public.lattafa_products for all to authenticated
  using (public.lattafa_is_admin()) with check (public.lattafa_is_admin());

-- La tabla lattafa_admins no se lee ni se cambia desde la página (solo la usa lattafa_is_admin())

-- ---------- Ajustes del sitio (fotos de la portada) ----------
create table if not exists public.lattafa_settings (
  key text primary key,
  value jsonb not null default '{}'
);
grant select on public.lattafa_settings to anon, authenticated;
grant insert, update, delete on public.lattafa_settings to authenticated;
alter table public.lattafa_settings enable row level security;
drop policy if exists "ver ajustes lattafa" on public.lattafa_settings;
create policy "ver ajustes lattafa" on public.lattafa_settings for select using (true);
drop policy if exists "admin ajustes lattafa" on public.lattafa_settings;
create policy "admin ajustes lattafa" on public.lattafa_settings for all to authenticated
  using (public.lattafa_is_admin()) with check (public.lattafa_is_admin());

-- ---------- Fotos: carpeta pública "lattafa" ----------
insert into storage.buckets (id, name, public) values ('lattafa', 'lattafa', true)
on conflict (id) do nothing;

drop policy if exists "ver fotos lattafa" on storage.objects;
create policy "ver fotos lattafa" on storage.objects for select using (bucket_id = 'lattafa');
drop policy if exists "admin sube fotos lattafa" on storage.objects;
create policy "admin sube fotos lattafa" on storage.objects for all to authenticated
  using (bucket_id = 'lattafa' and public.lattafa_is_admin())
  with check (bucket_id = 'lattafa' and public.lattafa_is_admin());

-- ============================================================
-- PASO FINAL (después de crear tu usuario en Authentication > Users):
-- convierte ese usuario en administrador. Cambia el correo por el tuyo y corre solo esta línea:
--
--   insert into public.lattafa_admins (user_id) select id from auth.users where email = 'tu-correo@gmail.com'
--   on conflict do nothing;
-- ============================================================
