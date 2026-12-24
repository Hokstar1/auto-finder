-- ============================================================================
-- S&H AUTO FINDER - Grant Super Admin access to approved owner Gmail accounts
-- ============================================================================
-- Run this in: Supabase Dashboard -> SQL Editor (project owner / postgres role).
-- Idempotent: safe to run more than once. Only the 3 trusted addresses below
-- receive Super Admin access; no other Gmail accounts are authorized.

insert into public.admins (email, role, added_by)
values
  ('shauto36@gmail.com', 'super_admin', 'manual:super_admins.sql'),
  ('henrykyeremeh28@gmail.com', 'super_admin', 'manual:super_admins.sql'),
  ('honorablesaineydanjo@gmail.com', 'super_admin', 'manual:super_admins.sql')
on conflict (lower(email)) do update
  set role = 'super_admin';

-- Verify the resulting allowlist:
select email, role, added_by, created_at
from public.admins
order by role, email;
