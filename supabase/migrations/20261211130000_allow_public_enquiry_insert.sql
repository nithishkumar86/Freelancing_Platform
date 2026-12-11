-- =============================================================================
-- Migration : 20261211130000_allow_public_enquiry_insert
-- Purpose   : The website is now a STATIC site (Render Static Site), so the
--             enquiry form sends rows straight from the browser using the
--             Supabase PUBLISHABLE key (role: anon). This lets anon INSERT an
--             enquiry and nothing else.
--
-- Run after : 20261211120000_create_project_inquiries.sql
-- How to run: Supabase Dashboard -> SQL Editor -> New query -> paste this whole
--             file -> Run. It is safe to run more than once.
--
-- What anon (the publishable key) CAN do : insert the 6 form columns.
-- What anon CANNOT do                    : read, update or delete any enquiry,
--                                          or set status / internal_notes /
--                                          created_at / updated_at.
-- =============================================================================

begin;

-- -----------------------------------------------------------------------------
-- 1. Column-level INSERT only. No SELECT, UPDATE or DELETE.
-- -----------------------------------------------------------------------------
revoke all on table public.project_inquiries from anon;

grant insert (
  full_name,
  email,
  phone,
  location,
  project_type,
  project_description
) on table public.project_inquiries to anon;

-- -----------------------------------------------------------------------------
-- 2. RLS policy: anon may insert new enquiries only.
--    (status / internal_notes cannot be set by anon anyway, see the grant above;
--    the check is a second safety net.)
-- -----------------------------------------------------------------------------
drop policy if exists "Visitors can submit enquiries" on public.project_inquiries;

create policy "Visitors can submit enquiries"
  on public.project_inquiries
  for insert
  to anon
  with check (status = 'new' and internal_notes is null);

-- -----------------------------------------------------------------------------
-- 3. The before-insert trigger counts recent rows for the 5-per-hour limit.
--    anon has no SELECT, so the trigger function must run as its owner.
--    search_path is already pinned to '' and every table name is qualified.
-- -----------------------------------------------------------------------------
alter function public.project_inquiries_before_insert() security definer;

revoke execute on function public.project_inquiries_before_insert() from public, anon, authenticated;

commit;

-- -----------------------------------------------------------------------------
-- Verify (optional, run separately):
--
--   select grantee, privilege_type, column_name
--     from information_schema.column_privileges
--    where table_schema = 'public' and table_name = 'project_inquiries' and grantee = 'anon';
--   select policyname, cmd, roles from pg_policies where tablename = 'project_inquiries';
-- -----------------------------------------------------------------------------
