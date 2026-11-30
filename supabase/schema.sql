-- Sweetbites Patisserie schema. Run in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  price numeric(12,2) not null check (price >= 0),
  image_url text,
  category text not null default 'Signature Cakes',
  serving_size text,
  available boolean not null default true,
  daily_capacity integer check (daily_capacity is null or daily_capacity >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_reference text not null unique,
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  delivery_method text not null check (delivery_method in ('delivery','pickup')),
  delivery_date date not null,
  delivery_time text not null,
  delivery_address text not null default '',
  customer_notes text not null default '',
  subtotal numeric(12,2) not null check (subtotal >= 0),
  additional_charges numeric(12,2) not null default 0 check (additional_charges >= 0),
  total numeric(12,2) not null check (total >= 0),
  status text not null default 'pending' check (status in ('pending','confirmed','cancelled','completed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  confirmed_at timestamptz,
  cancelled_at timestamptz
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  unit_price numeric(12,2) not null check (unit_price >= 0),
  quantity integer not null check (quantity > 0),
  line_total numeric(12,2) not null check (line_total >= 0),
  created_at timestamptz not null default now()
);

create table if not exists public.store_settings (
  id uuid primary key default gen_random_uuid(),
  whatsapp_number text not null default '',
  business_email text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists public.email_logs (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references public.orders(id) on delete set null,
  recipient text not null,
  email_type text not null,
  status text not null check (status in ('sent','failed','pending')),
  error_message text,
  provider_message_id text,
  sent_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists orders_created_at_idx on public.orders(created_at desc);
create index if not exists orders_status_idx on public.orders(status);
create index if not exists orders_email_idx on public.orders(customer_email);
create index if not exists order_items_order_id_idx on public.order_items(order_id);
create index if not exists products_available_idx on public.products(available);

alter table public.admins enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.store_settings enable row level security;
alter table public.email_logs enable row level security;

-- Public visitors can only read products currently offered for sale.
drop policy if exists "Public can view available products" on public.products;
create policy "Public can view available products" on public.products
for select to anon, authenticated using (available = true or exists (select 1 from public.admins a where a.user_id = auth.uid()));

-- Admin-only product writes.
drop policy if exists "Admins manage products" on public.products;
create policy "Admins manage products" on public.products
for all to authenticated using (exists (select 1 from public.admins a where a.user_id = auth.uid()))
with check (exists (select 1 from public.admins a where a.user_id = auth.uid()));

-- Admins can see their own allow-list row only.
drop policy if exists "Admins can view own admin record" on public.admins;
create policy "Admins can view own admin record" on public.admins
for select to authenticated using (user_id = auth.uid());

-- Order data is private: only administrators can read or update it.
drop policy if exists "Admins manage orders" on public.orders;
create policy "Admins manage orders" on public.orders
for all to authenticated using (exists (select 1 from public.admins a where a.user_id = auth.uid()))
with check (exists (select 1 from public.admins a where a.user_id = auth.uid()));

drop policy if exists "Admins manage order items" on public.order_items;
create policy "Admins manage order items" on public.order_items
for all to authenticated using (exists (select 1 from public.admins a where a.user_id = auth.uid()))
with check (exists (select 1 from public.admins a where a.user_id = auth.uid()));

-- Store settings are publicly readable because the storefront needs the WhatsApp destination.
-- Only administrators can modify settings.
drop policy if exists "Public can read store settings" on public.store_settings;
create policy "Public can read store settings" on public.store_settings
for select to anon, authenticated using (true);
drop policy if exists "Admins manage store settings" on public.store_settings;
create policy "Admins manage store settings" on public.store_settings
for all to authenticated using (exists (select 1 from public.admins a where a.user_id = auth.uid()))
with check (exists (select 1 from public.admins a where a.user_id = auth.uid()));

drop policy if exists "Admins read email logs" on public.email_logs;
create policy "Admins read email logs" on public.email_logs
for select to authenticated using (exists (select 1 from public.admins a where a.user_id = auth.uid()));

-- Create the public product-image bucket.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images','product-images',true,5242880,array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

drop policy if exists "Anyone can view product images" on storage.objects;
create policy "Anyone can view product images" on storage.objects
for select to public using (bucket_id = 'product-images');

drop policy if exists "Admins upload product images" on storage.objects;
create policy "Admins upload product images" on storage.objects
for insert to authenticated with check (
  bucket_id = 'product-images' and exists (select 1 from public.admins a where a.user_id = auth.uid())
);
drop policy if exists "Admins update product images" on storage.objects;
create policy "Admins update product images" on storage.objects
for update to authenticated using (
  bucket_id = 'product-images' and exists (select 1 from public.admins a where a.user_id = auth.uid())
) with check (
  bucket_id = 'product-images' and exists (select 1 from public.admins a where a.user_id = auth.uid())
);
drop policy if exists "Admins delete product images" on storage.objects;
create policy "Admins delete product images" on storage.objects
for delete to authenticated using (
  bucket_id = 'product-images' and exists (select 1 from public.admins a where a.user_id = auth.uid())
);

-- Seed the singleton settings row if the table is empty.
insert into public.store_settings (whatsapp_number,business_email)
select '', '' where not exists (select 1 from public.store_settings);
