-- ============================================================================
-- S&H AUTO FINDER - Initial Supabase Schema, Storage Bucket, and RLS Policies
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. TABLES
-- ----------------------------------------------------------------------------

-- Vehicles listed for sale or rental
create table if not exists public.cars (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  listing_type text not null check (listing_type in ('sale', 'rental')),
  make text not null,
  model text not null,
  year integer not null check (year >= 1950 and year <= 2100),
  color text,
  mileage integer check (mileage is null or mileage >= 0),
  fuel_type text,
  transmission text,
  engine_size text,
  body_type text,
  condition text not null default 'used' check (condition in ('new', 'used')),
  location text,
  description text,
  features text[] not null default '{}',
  sale_price numeric(14, 2) check (sale_price is null or sale_price >= 0),
  rental_price_day numeric(12, 2) check (rental_price_day is null or rental_price_day >= 0),
  rental_price_week numeric(12, 2) check (rental_price_week is null or rental_price_week >= 0),
  rental_price_month numeric(12, 2) check (rental_price_month is null or rental_price_month >= 0),
  status text not null default 'available' check (status in ('available', 'reserved', 'sold', 'rented')),
  is_featured boolean not null default false,
  is_published boolean not null default false,
  cover_image_url text,
  created_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Gallery images for each car
create table if not exists public.car_images (
  id uuid primary key default gen_random_uuid(),
  car_id uuid not null references public.cars(id) on delete cascade,
  image_url text not null,
  sort_order integer not null default 0
);

-- Customer requests to rent a vehicle
create table if not exists public.rental_requests (
  id uuid primary key default gen_random_uuid(),
  car_id uuid not null references public.cars(id) on delete cascade,
  customer_name text not null,
  phone text not null,
  email text,
  pickup_date date not null,
  return_date date not null check (return_date >= pickup_date),
  pickup_location text not null,
  message text,
  status text not null default 'new' check (status in ('new', 'contacted', 'confirmed', 'completed', 'cancelled')),
  admin_notes text,
  created_at timestamptz not null default now()
);

-- General enquiries and "Request a Car" submissions
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  car_id uuid references public.cars(id) on delete set null,
  name text not null,
  phone text not null,
  email text,
  message text,
  type text not null default 'general' check (type in ('general', 'car_request')),
  wanted_make text,
  wanted_model text,
  wanted_budget numeric(14, 2) check (wanted_budget is null or wanted_budget >= 0),
  wanted_year_from integer check (wanted_year_from is null or (wanted_year_from >= 1950 and wanted_year_from <= 2100)),
  wanted_year_to integer check (wanted_year_to is null or (wanted_year_to >= 1950 and wanted_year_to <= 2100)),
  status text not null default 'new' check (status in ('new', 'contacted', 'closed')),
  created_at timestamptz not null default now()
);

-- Approved Gmail allowlist for the admin dashboard
create table if not exists public.admins (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  role text not null default 'staff' check (role in ('super_admin', 'staff')),
  added_by text,
  created_at timestamptz not null default now()
);

-- Case-insensitive uniqueness on admin email
create unique index if not exists admins_email_lower_idx
  on public.admins (lower(email));

-- Admin audit trail
create table if not exists public.activity_log (
  id uuid primary key default gen_random_uuid(),
  admin_email text not null,
  action text not null,
  entity text not null,
  entity_id text,
  created_at timestamptz not null default now()
);

-- Single-row global site configuration
create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  whatsapp_number text not null default '2200000000',
  phone text not null default '+220 000 0000',
  email text not null default 'info@shautofinder.gm',
  address text not null default 'Kairaba Avenue, Serrekunda, The Gambia',
  opening_hours text not null default 'Mon - Sat: 8:30 AM - 6:30 PM',
  social_links jsonb not null default '{}'::jsonb,
  hero_text jsonb not null default '{}'::jsonb,
  testimonials jsonb not null default '[]'::jsonb,
  exchange_rates jsonb not null default '{"USD": 0.014, "EUR": 0.013}'::jsonb,
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 2. INDEXES & TRIGGERS
-- ----------------------------------------------------------------------------

create index if not exists cars_listing_published_idx
  on public.cars (listing_type, is_published, status);

create index if not exists cars_featured_idx
  on public.cars (is_featured, is_published)
  where is_featured = true;

create index if not exists car_images_car_sort_idx
  on public.car_images (car_id, sort_order);

create index if not exists rental_requests_status_created_idx
  on public.rental_requests (status, created_at desc);

create index if not exists enquiries_status_created_idx
  on public.enquiries (status, created_at desc);

create index if not exists activity_log_created_idx
  on public.activity_log (created_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists cars_set_updated_at on public.cars;
create trigger cars_set_updated_at
  before update on public.cars
  for each row
  execute function public.set_updated_at();

drop trigger if exists site_settings_set_updated_at on public.site_settings;
create trigger site_settings_set_updated_at
  before update on public.site_settings
  for each row
  execute function public.set_updated_at();

-- Normalize admin email to lowercase on insert/update
create or replace function public.normalize_admin_email()
returns trigger
language plpgsql
as $$
begin
  new.email = lower(trim(new.email));
  return new;
end;
$$;

drop trigger if exists admins_normalize_email on public.admins;
create trigger admins_normalize_email
  before insert or update on public.admins
  for each row
  execute function public.normalize_admin_email();

-- ----------------------------------------------------------------------------
-- 3. RLS HELPER FUNCTIONS (SECURITY DEFINER to avoid recursive policy checks)
-- ----------------------------------------------------------------------------

create or replace function public.current_user_email()
returns text
language sql
stable
as $$
  select nullif(lower(trim(coalesce(auth.jwt() ->> 'email', ''))), '');
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admins a
    where lower(a.email) = public.current_user_email()
  );
$$;

create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admins a
    where lower(a.email) = public.current_user_email()
      and a.role = 'super_admin'
  );
$$;

-- ----------------------------------------------------------------------------
-- 4. ROW-LEVEL SECURITY POLICIES
-- ----------------------------------------------------------------------------

alter table public.cars enable row level security;
alter table public.car_images enable row level security;
alter table public.rental_requests enable row level security;
alter table public.enquiries enable row level security;
alter table public.admins enable row level security;
alter table public.activity_log enable row level security;
alter table public.site_settings enable row level security;

-- CARS: public reads only published cars; admins have full access
drop policy if exists "Public can view published cars" on public.cars;
create policy "Public can view published cars"
  on public.cars
  for select
  to anon, authenticated
  using (is_published = true or public.is_admin());

drop policy if exists "Admins can insert cars" on public.cars;
create policy "Admins can insert cars"
  on public.cars
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update cars" on public.cars;
create policy "Admins can update cars"
  on public.cars
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete cars" on public.cars;
create policy "Admins can delete cars"
  on public.cars
  for delete
  to authenticated
  using (public.is_admin());

-- CAR_IMAGES: public reads images for published cars; admins have full access
drop policy if exists "Public can view published car images" on public.car_images;
create policy "Public can view published car images"
  on public.car_images
  for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.cars c
      where c.id = car_id
        and c.is_published = true
    )
    or public.is_admin()
  );

drop policy if exists "Admins can insert car images" on public.car_images;
create policy "Admins can insert car images"
  on public.car_images
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update car images" on public.car_images;
create policy "Admins can update car images"
  on public.car_images
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete car images" on public.car_images;
create policy "Admins can delete car images"
  on public.car_images
  for delete
  to authenticated
  using (public.is_admin());

-- RENTAL_REQUESTS: public can insert; only admins can read/update/delete
drop policy if exists "Public can submit rental requests" on public.rental_requests;
create policy "Public can submit rental requests"
  on public.rental_requests
  for insert
  to anon, authenticated
  with check (
    exists (
      select 1
      from public.cars c
      where c.id = car_id
        and c.is_published = true
        and c.listing_type = 'rental'
    )
  );

drop policy if exists "Admins can read rental requests" on public.rental_requests;
create policy "Admins can read rental requests"
  on public.rental_requests
  for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admins can update rental requests" on public.rental_requests;
create policy "Admins can update rental requests"
  on public.rental_requests
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete rental requests" on public.rental_requests;
create policy "Admins can delete rental requests"
  on public.rental_requests
  for delete
  to authenticated
  using (public.is_admin());

-- ENQUIRIES: public can insert; only admins can read/update/delete
drop policy if exists "Public can submit enquiries" on public.enquiries;
create policy "Public can submit enquiries"
  on public.enquiries
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Admins can read enquiries" on public.enquiries;
create policy "Admins can read enquiries"
  on public.enquiries
  for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admins can update enquiries" on public.enquiries;
create policy "Admins can update enquiries"
  on public.enquiries
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete enquiries" on public.enquiries;
create policy "Admins can delete enquiries"
  on public.enquiries
  for delete
  to authenticated
  using (public.is_admin());

-- ADMINS: authenticated users can check their own row, admins can list; only super_admins can write
drop policy if exists "Admins or self can read admin status" on public.admins;
create policy "Admins or self can read admin status"
  on public.admins
  for select
  to authenticated
  using (
    lower(email) = public.current_user_email()
    or public.is_admin()
  );

drop policy if exists "Super admins can insert admins" on public.admins;
create policy "Super admins can insert admins"
  on public.admins
  for insert
  to authenticated
  with check (public.is_super_admin());

drop policy if exists "Super admins can update admins" on public.admins;
create policy "Super admins can update admins"
  on public.admins
  for update
  to authenticated
  using (public.is_super_admin())
  with check (public.is_super_admin());

drop policy if exists "Super admins can delete admins" on public.admins;
create policy "Super admins can delete admins"
  on public.admins
  for delete
  to authenticated
  using (public.is_super_admin());

-- ACTIVITY_LOG: only admins can read and insert
drop policy if exists "Admins can read activity log" on public.activity_log;
create policy "Admins can read activity log"
  on public.activity_log
  for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admins can insert activity log" on public.activity_log;
create policy "Admins can insert activity log"
  on public.activity_log
  for insert
  to authenticated
  with check (public.is_admin());

-- SITE_SETTINGS: public can read; only admins can write
drop policy if exists "Public can read site settings" on public.site_settings;
create policy "Public can read site settings"
  on public.site_settings
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can insert site settings" on public.site_settings;
create policy "Admins can insert site settings"
  on public.site_settings
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update site settings" on public.site_settings;
create policy "Admins can update site settings"
  on public.site_settings
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 5. STORAGE BUCKET FOR CAR IMAGES + STORAGE RLS
-- ----------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'car-images',
  'car-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can view car images storage" on storage.objects;
create policy "Public can view car images storage"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'car-images');

drop policy if exists "Admins can upload car images storage" on storage.objects;
create policy "Admins can upload car images storage"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'car-images' and public.is_admin());

drop policy if exists "Admins can update car images storage" on storage.objects;
create policy "Admins can update car images storage"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'car-images' and public.is_admin())
  with check (bucket_id = 'car-images' and public.is_admin());

drop policy if exists "Admins can delete car images storage" on storage.objects;
create policy "Admins can delete car images storage"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'car-images' and public.is_admin());
