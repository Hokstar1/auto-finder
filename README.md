# S&H Auto Finder — Website & Admin Dashboard

Production-ready car agent website and secure admin dashboard for **S&H Auto Finder** in The Gambia (Banjul, Serrekunda, Brikama & surroundings). Connects car buyers with verified sellers and manages vehicle rentals with GMD pricing and optional USD/EUR diaspora estimates.

## Project Status: What Is Done vs. What Remains

### What Is Done (All 12 Steps Implemented)
- **Step 1 — Project Setup & Design System:** Next.js 15 + Tailwind CSS configured with S&H Auto Finder brand palette (`#0A0A0A`, `#E10600`, `#FFFFFF`, `#F4F4F4`), `Barlow Condensed` italic display headings + `Inter` body font, reusable UI components (`Button`, `SectionTag`, `Badge`, `Card`, `Input`, `Select`, `Textarea`, `Modal`, `Toast`, `RacingDivider`), centered floating navbar (`20px` inset from edges with top spacing, auto-hides when scrolling away from Home hero), mobile drawer, footer, floating WhatsApp button, and official logo favicon.
- **Step 2 — Database & Storage:** Full Supabase schema (`cars`, `car_images`, `rental_requests`, `enquiries`, `admins`, `activity_log`, `site_settings`), `car-images` Storage bucket, Row-Level Security policies, idempotent seed data (3 sale + 3 rental cars + 3 admin accounts), and `/api/health/db` verification endpoint.
- **Step 3 — Admin Authentication (Gmail Allowlist):** Google OAuth at `/admin/login` (no public sign-up), `/auth/callback` allowlist check, client & server route protection, Admin Sidebar shell, and Super Admin-only Team Access (`/admin/team`).
- **Step 4 — Admin Car Management:** `/admin/cars` list with search, filters, inline status/publish/feature toggles, duplicate, delete confirmation, and `/admin/cars/new` + `/admin/cars/[id]/edit` with Sale/Rental pricing toggle, features checklist, drag-and-drop multi-image upload with automatic WebP compression, reordering, cover selection, and audit logging.
- **Step 5 — Home Page:** Quick Search Bar (Buy/Rent toggle, Make, GMD budget), Featured Cars grid with `GMD / USD / EUR` diaspora toggle, How It Works, Why Choose S&H, Testimonials from `site_settings`, and WhatsApp CTA band.
- **Step 6 — Mustang Reveal Hero:** Full-screen `/hero/mustang-reveal.mp4` video hero with overlaid S&H logo, tagline, subtitle, and Buy/Rent buttons; captures the final frame on video end with aerodynamic wind streaks and zooms off on scroll via GSAP ScrollTrigger.
- **Step 7 — Sale Page & Car Detail Pages:** `/sale` with 10 combined filters, sorting, pagination, and empty state linking to Request a Car; `/cars/[slug]` with touch-swipeable zoom gallery, specs table, features, WhatsApp (prefilled with car title & link), Call, Enquire modal, Similar Cars, and Open Graph metadata.
- **Step 8 — Rental Page & Request Flow:** `/rental` with daily/weekly/monthly GMD rates, Request to Rent form with live estimate (`"Estimate only, final price confirmed by S&H"`), strict date validation, `"Currently rented."` state, confirmation + `"Continue on WhatsApp"`, honeypot, and rate limiting.
- **Step 9 — Admin Inbox & Dashboard:** `/admin/rental-requests` (filters, search, detail drawer, WhatsApp follow-up, private notes, status sync setting car to `rented`/`available`), `/admin/enquiries` (General + Request a Car), `/admin` Dashboard KPI totals + latest requests, and optional Resend email notifications.
- **Step 10 — Contact, Request a Car & Site Settings:** `/contact` with live contact info, Google Map, General Message & Request a Car tabs, and `/admin/settings` editor for contact details, socials, hero text, testimonials, and USD/EUR rates.
- **Step 11 — Performance, SEO & Security:** Security headers (`next.config.ts`), dynamic `sitemap.xml`, `robots.txt`, JSON-LD (`AutoDealer` & `Vehicle`), custom 404, error boundary, loading skeleton, optional Google Analytics (`NEXT_PUBLIC_GA_ID`), and `/privacy` + `/terms` pages.
- **Step 12 — Activity Log & Docs:** Live `/admin/activity-log` viewer, `README.md`, and `ADMIN_GUIDE.md`.

### What Remains (Your Environment, Verification & Go-Live)
1. **Run & verify the production build locally:**
   ```powershell
   npm install
   npm run build
   ```
   *(Fix or report any build/type issues if they appear—none should remain after the `cookiesToSet` type fix.)*
2. **Connect Supabase & run SQL scripts:**
   - Create `.env.local` from `.env.example` with your real `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `INITIAL_SUPER_ADMIN_EMAIL=shauto36@gmail.com,henrykyeremeh28@gmail.com,saineydanjo@gmail.com`.
   - Run `supabase/migrations/001_initial_schema.sql` and `supabase/seed.sql` in the Supabase SQL Editor.
   - Enable **Google OAuth** in Supabase Authentication and add `http://localhost:3000/auth/callback` (and your production domain `/auth/callback`) to Redirect URLs.
3. **Verify hero video & media assets:**
   - Confirm `public/hero/mustang-reveal.mp4` is present and under ~5 MB.
   - Replace the 6 seeded placeholder car photos with real vehicle photos in `/admin/cars`.
4. **Configure optional services:**
   - Add `RESEND_API_KEY` + `NOTIFICATION_FROM_EMAIL` in `.env.local` / Vercel if you want automatic admin email alerts on new enquiries and rental requests.
   - Add `NEXT_PUBLIC_GA_ID` if you want Google Analytics 4 tracking.
5. **Run the Final QA Checklist (below) & Deploy to Vercel:**
   - Test at `360px`, `768px`, and desktop widths, run Lighthouse Mobile (target 85+), then deploy to Vercel and connect your custom domain.

## Tech Stack
- **Framework:** Next.js 15 (App Router, React 19, TypeScript)
- **Styling:** Tailwind CSS (racing-inspired brand palette: `#0A0A0A`, `#E10600`, `#FFFFFF`, `#F4F4F4`; `Barlow Condensed` display + `Inter` body)
- **Animations:** GSAP + ScrollTrigger (`mustang-reveal.mp4` hero with end-frame wind streaks and scroll zoom-off)
- **Database, Auth & Storage:** Supabase (Postgres, Row-Level Security, Google OAuth allowlist, `car-images` Storage bucket)
- **Email Notifications (Optional):** Resend API
- **Hosting:** Vercel

## Local Setup

1. **Install dependencies:**
   ```powershell
   npm install
   ```
2. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and fill in your credentials (see table below).
3. **Add hero video:**
   Place your compressed Mustang reveal video at:
   `public/hero/mustang-reveal.mp4`
4. **Run the development server:**
   ```powershell
   npm run dev
   ```
   Open `http://localhost:3000`.

## Environment Variables

| Variable | Scope | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public | Production domain URL (e.g. `https://shautofinder.gm`) |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Public | Default WhatsApp number with country code, digits only (e.g. `2205027721`) |
| `NEXT_PUBLIC_PHONE_NUMBER` | Public | Default display phone number |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Public | Default contact email |
| `NEXT_PUBLIC_BUSINESS_ADDRESS` | Public | Default showroom/office address |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Supabase anon/public key (RLS enforced) |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server only** | Used to bootstrap initial Super Admin & send admin email notifications |
| `INITIAL_SUPER_ADMIN_EMAIL` | **Server only** | First approved Gmail address auto-seeded as `super_admin` |
| `RESEND_API_KEY` | **Server only** | Optional Resend API key for new request/enquiry email alerts |
| `NOTIFICATION_FROM_EMAIL` | **Server only** | Optional verified sender address for Resend emails |
| `NEXT_PUBLIC_GA_ID` | Public | Optional Google Analytics 4 Measurement ID (`G-XXXXXXXXXX`) |

## Supabase Production Setup

1. Create a new Supabase project.
2. In **SQL Editor**, run:
   - `supabase/migrations/001_initial_schema.sql` (creates all 7 tables, indexes, triggers, `car-images` bucket, and full RLS policies)
   - `supabase/seed.sql` (seeds initial `site_settings`, 3 sale cars, and 3 rental cars — optional for production once real inventory is added)
3. In **Authentication → Providers → Google**, enable Google OAuth using your Google Cloud OAuth Client ID and Client Secret.
4. In **Authentication → URL Configuration**:
   - **Site URL:** `https://your-custom-domain.com`
   - **Redirect URLs:**
     - `http://localhost:3000/auth/callback`
     - `https://your-custom-domain.com/auth/callback`
5. Verify database health by visiting `/api/health/db` (checks seed count, confirms public anon writes to `cars` are blocked by RLS, and checks `car-images` bucket access).

## Vercel Deployment & Custom Domain

1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import the repository into **Vercel**.
3. Add all environment variables listed above under **Project Settings → Environment Variables**.
4. Click **Deploy** (Vercel runs `npm run build` automatically).
5. **Custom Domain:**
   - Go to **Project Settings → Domains** and add your custom domain (e.g. `shautofinder.gm` and `www.shautofinder.gm`).
   - Update your DNS registrar with the `A` / `CNAME` records shown by Vercel.
   - Update `NEXT_PUBLIC_SITE_URL` in Vercel and the OAuth Redirect URL in Supabase to match the custom domain, then redeploy.

## Final QA Checklist (Step 12)

Run `npm run build` and `npm run start`, then verify:
- [ ] **Responsive layouts:** Home (`/`), `/sale`, `/rental`, `/cars/[slug]`, `/contact`, `/privacy`, `/terms` at `360px`, `768px`, and desktop widths (no horizontal overflow).
- [ ] **Hero & navbar:** `mustang-reveal.mp4` autoplays muted, wind streaks animate after video ends, car zooms off on scroll, navbar hides smoothly when scrolling down away from the hero, and `prefers-reduced-motion` fallback works.
- [ ] **Sale & Rental filters:** Combined filters, sorting, pagination, `GMD / USD / EUR` toggle, Sold/Rented badges, and empty state linking to Request a Car.
- [ ] **Image upload & reordering:** Upload multiple photos in `/admin/cars`, confirm automatic WebP compression, drag/button reorder, set cover photo, delete photo.
- [ ] **Auth & permissions:** Allowed Gmail signs in at `/admin/login`; unlisted Gmail is signed out with `"Access denied: this account is not authorized."`; Staff cannot view or open `/admin/team`.
- [ ] **Rental flow end to end:** Submit request on `/cars/[slug]` (verify past/inverted dates are blocked), confirm confirmation + `"Continue on WhatsApp"`, confirm request in `/admin/rental-requests` → car changes to `rented` → complete/cancel → car returns to `available`; verify dashboard counts update.
- [ ] **Contact & Request a Car:** Both forms submit on `/contact`, save to `enquiries`, appear in `/admin/enquiries`, and trigger email alerts if `RESEND_API_KEY` is configured.
- [ ] **WhatsApp links & SEO:** Prefilled WhatsApp messages include car title + page link; `/sitemap.xml`, `/robots.txt`, custom 404, and Open Graph previews work.

See [ADMIN_GUIDE.md](./ADMIN_GUIDE.md) for daily team operations.
# auto-finder
