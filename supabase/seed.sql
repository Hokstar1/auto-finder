-- ============================================================================
-- S&H AUTO FINDER - Seed Data (Site Settings + 3 Sale Cars + 3 Rental Cars)
-- Run after 001_initial_schema.sql in the Supabase SQL Editor.
-- ============================================================================

-- 1. Site settings (single row id = 1)
insert into public.site_settings (
  id,
  whatsapp_number,
  phone,
  email,
  address,
  opening_hours,
  social_links,
  hero_text,
  testimonials,
  exchange_rates
)
values (
  1,
  '2200000000',
  '+220 000 0000',
  'info@shautofinder.gm',
  'Kairaba Avenue, Serrekunda, The Gambia',
  'Mon - Sat: 8:30 AM - 6:30 PM',
  '{
    "facebook": "https://facebook.com",
    "instagram": "https://instagram.com",
    "tiktok": "https://tiktok.com"
  }'::jsonb,
  '{
    "tagline": "Find It. Drive It. Love It",
    "subtitle": "Trusted car sourcing, verified vehicles for sale, and reliable car rentals across Banjul, Serrekunda, and Brikama."
  }'::jsonb,
  '[
    {
      "name": "Modou Lamin S.",
      "location": "Serrekunda",
      "quote": "S&H Auto Finder inspected three cars before recommending my Toyota RAV4. Transparent pricing and smooth transfer paperwork."
    },
    {
      "name": "Fatou B.",
      "location": "Banjul / UK Diaspora",
      "quote": "Arranged a family SUV from abroad via WhatsApp. Clear videos, honest condition report, and ready on arrival."
    },
    {
      "name": "Ebrima J.",
      "location": "Brikama",
      "quote": "Rented a clean sedan for a week of business meetings. Delivered on time in Kololi with zero hassle."
    }
  ]'::jsonb,
  '{
    "USD": 0.014,
    "EUR": 0.013
  }'::jsonb
)
on conflict (id) do nothing;

-- 2. Seed 3 sample cars for SALE
insert into public.cars (
  id,
  title,
  slug,
  listing_type,
  make,
  model,
  year,
  color,
  mileage,
  fuel_type,
  transmission,
  engine_size,
  body_type,
  condition,
  location,
  description,
  features,
  sale_price,
  status,
  is_featured,
  is_published,
  cover_image_url,
  created_by
)
values
(
  '11111111-1111-4111-8111-111111111101',
  '2019 Toyota RAV4 XLE AWD',
  '2019-toyota-rav4-xle-awd',
  'sale',
  'Toyota',
  'RAV4',
  2019,
  'Pearl White',
  68500,
  'Petrol',
  'Automatic',
  '2.5L',
  'SUV',
  'used',
  'Serrekunda',
  'Well-maintained 2019 Toyota RAV4 XLE ideal for coastal and highway driving in The Gambia. Cold AC, clean interior, and verified seller documents.',
  array['Air Conditioning', 'Reverse Camera', 'Bluetooth', 'Cruise Control', 'Alloy Wheels', 'Keyless Entry'],
  1450000,
  'available',
  true,
  true,
  '/placeholders/sale-rav4.svg',
  'seed'
),
(
  '11111111-1111-4111-8111-111111111102',
  '2018 Mercedes-Benz C300 AMG Line',
  '2018-mercedes-benz-c300-amg-line',
  'sale',
  'Mercedes-Benz',
  'C300',
  2018,
  'Obsidian Black',
  74000,
  'Petrol',
  'Automatic',
  '2.0L Turbo',
  'Sedan',
  'used',
  'Kololi / Senegambia',
  'Executive black C300 with leather interior, panoramic sunroof, and full service check completed by S&H Auto Finder.',
  array['Air Conditioning', 'Leather Seats', 'Sunroof', 'Reverse Camera', 'Bluetooth', 'Push Start'],
  1650000,
  'available',
  true,
  true,
  '/placeholders/sale-c300.svg',
  'seed'
),
(
  '11111111-1111-4111-8111-111111111103',
  '2020 Hyundai Tucson GLS',
  '2020-hyundai-tucson-gls',
  'sale',
  'Hyundai',
  'Tucson',
  2020,
  'Metallic Silver',
  52000,
  'Petrol',
  'Automatic',
  '2.0L',
  'SUV',
  'used',
  'Banjul',
  'Fuel-efficient compact SUV with spacious cabin, Apple CarPlay / Android Auto, and strong suspension suited for city and up-country routes.',
  array['Air Conditioning', 'Bluetooth', 'Reverse Camera', 'Apple CarPlay', 'USB Ports', 'ABS Brakes'],
  1220000,
  'reserved',
  false,
  true,
  '/placeholders/sale-tucson.svg',
  'seed'
)
on conflict (slug) do nothing;

-- 3. Seed 3 sample cars for RENTAL
insert into public.cars (
  id,
  title,
  slug,
  listing_type,
  make,
  model,
  year,
  color,
  mileage,
  fuel_type,
  transmission,
  engine_size,
  body_type,
  condition,
  location,
  description,
  features,
  rental_price_day,
  rental_price_week,
  rental_price_month,
  status,
  is_featured,
  is_published,
  cover_image_url,
  created_by
)
values
(
  '22222222-2222-4222-8222-222222222201',
  '2021 Toyota Corolla SE',
  '2021-toyota-corolla-se-rental',
  'rental',
  'Toyota',
  'Corolla',
  2021,
  'Racing Red',
  41000,
  'Petrol',
  'Automatic',
  '1.8L',
  'Sedan',
  'used',
  'Serrekunda',
  'Reliable, economical daily rental sedan perfect for Banjul Airport pickups, business trips, and city errands.',
  array['Air Conditioning', 'Bluetooth', 'Reverse Camera', 'Eco Mode', 'USB Ports'],
  3500,
  21000,
  75000,
  'available',
  true,
  true,
  '/placeholders/rental-corolla.svg',
  'seed'
),
(
  '22222222-2222-4222-8222-222222222202',
  '2020 Toyota Land Cruiser Prado',
  '2020-toyota-land-cruiser-prado-rental',
  'rental',
  'Toyota',
  'Land Cruiser Prado',
  2020,
  'Jet Black',
  63000,
  'Diesel',
  'Automatic',
  '2.8L Turbo',
  'SUV',
  'used',
  'Bijilo',
  'Full-size 7-seater 4x4 Prado built for comfort across Greater Banjul and up-country travel.',
  array['Air Conditioning', '4x4 Drive', 'Leather Seats', 'Reverse Camera', 'GPS Navigation', '7 Seats'],
  7500,
  45000,
  165000,
  'available',
  true,
  true,
  '/placeholders/rental-prado.svg',
  'seed'
),
(
  '22222222-2222-4222-8222-222222222203',
  '2019 Kia Sportage EX',
  '2019-kia-sportage-ex-rental',
  'rental',
  'Kia',
  'Sportage',
  2019,
  'Graphite Gray',
  58000,
  'Petrol',
  'Automatic',
  '2.0L',
  'SUV',
  'used',
  'Brikama',
  'Comfortable mid-size SUV available for short-term and monthly rentals with airport or hotel delivery.',
  array['Air Conditioning', 'Bluetooth', 'Reverse Camera', 'Cruise Control', 'Alloy Wheels'],
  4500,
  27000,
  98000,
  'available',
  false,
  true,
  '/placeholders/rental-sportage.svg',
  'seed'
)
on conflict (slug) do nothing;

-- 4. Seed gallery images in car_images (idempotent)
insert into public.car_images (id, car_id, image_url, sort_order)
values
  ('33333333-3333-4333-8333-333333333301', '11111111-1111-4111-8111-111111111101', '/placeholders/sale-rav4.svg', 0),
  ('33333333-3333-4333-8333-333333333302', '11111111-1111-4111-8111-111111111102', '/placeholders/sale-c300.svg', 0),
  ('33333333-3333-4333-8333-333333333303', '11111111-1111-4111-8111-111111111103', '/placeholders/sale-tucson.svg', 0),
  ('33333333-3333-4333-8333-333333333304', '22222222-2222-4222-8222-222222222201', '/placeholders/rental-corolla.svg', 0),
  ('33333333-3333-4333-8333-333333333305', '22222222-2222-4222-8222-222222222202', '/placeholders/rental-prado.svg', 0),
  ('33333333-3333-4333-8333-333333333306', '22222222-2222-4222-8222-222222222203', '/placeholders/rental-sportage.svg', 0)
on conflict (id) do nothing;

-- 5. Seed approved admin Gmail accounts (idempotent)
insert into public.admins (email, role, added_by)
values
  ('shauto36@gmail.com', 'super_admin', 'seed'),
  ('henrykyeremeh28@gmail.com', 'super_admin', 'seed'),
  ('honorablesaineydanjo@gmail.com', 'super_admin', 'seed')
on conflict (email) do nothing;
