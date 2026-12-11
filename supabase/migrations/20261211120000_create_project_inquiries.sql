-- =============================================================================
-- Migration : 20261211120000_create_project_inquiries
-- Purpose   : Stores the "Start a project" form submissions from the proposal
--             website (name, contact details, project type and description).
--
-- How to run: Supabase Dashboard -> SQL Editor -> New query -> paste this whole
--             file -> Run. It is safe to run more than once.
--
-- Security model
--   * Row Level Security is ON and there are NO policies for the `anon` or
--     `authenticated` roles, and their table privileges are revoked. The
--     public API keys can neither read nor write enquiries.
--   * Only the website's server (Next.js Server Action using the secret /
--     service-role key, never sent to the browser) inserts rows.
--   * You read and manage enquiries in the Table Editor or the SQL Editor.
--
-- Keep in sync with: src/lib/inquiry.ts (field rules and project types).
-- =============================================================================

begin;

-- -----------------------------------------------------------------------------
-- 1. Table
-- -----------------------------------------------------------------------------
create table if not exists public.project_inquiries (
  id                  bigint generated always as identity primary key,

  -- Submitted by the client
  full_name           text        not null,
  email               text        not null,
  phone               text,
  location            text        not null,
  project_type        text        not null,
  project_description text        not null,

  -- Managed by the team
  status              text        not null default 'new',
  internal_notes      text,

  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),

  constraint project_inquiries_full_name_length
    check (char_length(full_name) between 2 and 120),

  constraint project_inquiries_email_format
    check (
      char_length(email) <= 254
      and email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
    ),

  constraint project_inquiries_phone_format
    check (phone is null or phone ~ '^\+?[0-9 ()-]{7,20}$'),

  constraint project_inquiries_location_length
    check (char_length(location) between 2 and 120),

  constraint project_inquiries_project_type_valid
    check (project_type in (
      'sales_landing_page',
      'product_page',
      'business_portfolio_website',
      'app_development',
      'multi_tenant_website',
      '3d_website',
      'automation_claude_codex',
      'automation_n8n_make'
    )),

  constraint project_inquiries_description_length
    check (char_length(project_description) between 10 and 5000),

  constraint project_inquiries_status_valid
    check (status in ('new', 'contacted', 'in_discussion', 'won', 'lost', 'spam'))
);

comment on table  public.project_inquiries is
  'Project enquiries submitted through the proposal website contact form.';
comment on column public.project_inquiries.project_type is
  'sales_landing_page = Sales landing page | product_page = Product page | '
  'business_portfolio_website = Business portfolio website | '
  'app_development = App development | multi_tenant_website = Multi-tenant website | '
  '3d_website = 3D website | automation_claude_codex = Automation with Claude, '
  'Claude Code, Cowork and Codex | automation_n8n_make = Automation with n8n and Make';
comment on column public.project_inquiries.status is
  'Pipeline stage set by the team: new, contacted, in_discussion, won, lost, spam.';
comment on column public.project_inquiries.internal_notes is
  'Private notes for the team. Never shown to the client.';

-- -----------------------------------------------------------------------------
-- 2. Indexes
-- -----------------------------------------------------------------------------
-- Inbox view: newest enquiries per status (e.g. status = 'new').
create index if not exists project_inquiries_status_created_at_idx
  on public.project_inquiries (status, created_at desc);

-- Repeat-sender lookups and the per-email submission limit below.
create index if not exists project_inquiries_email_created_at_idx
  on public.project_inquiries (email, created_at desc);

-- -----------------------------------------------------------------------------
-- 3. Before-insert guard: normalise input and limit repeat submissions
--    Runs before the CHECK constraints, so trimmed values are what get checked.
-- -----------------------------------------------------------------------------
create or replace function public.project_inquiries_before_insert()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  recent_count integer;
begin
  new.full_name           := btrim(new.full_name);
  new.email               := lower(btrim(new.email));
  new.phone               := nullif(btrim(new.phone), '');
  new.location            := btrim(new.location);
  new.project_description := btrim(new.project_description);

  -- At most 5 enquiries per email address in any rolling hour.
  select count(*)
    into recent_count
    from public.project_inquiries
   where email = new.email
     and created_at > now() - interval '1 hour';

  if recent_count >= 5 then
    raise exception 'too_many_inquiries'
      using errcode = 'P0001',
            hint    = 'Too many enquiries from this email address. Try again in an hour.';
  end if;

  return new;
end;
$$;

comment on function public.project_inquiries_before_insert() is
  'Trims and lower-cases enquiry fields and allows at most 5 enquiries per email per hour.';

drop trigger if exists project_inquiries_before_insert on public.project_inquiries;
create trigger project_inquiries_before_insert
  before insert on public.project_inquiries
  for each row
  execute function public.project_inquiries_before_insert();

-- -----------------------------------------------------------------------------
-- 4. Keep updated_at current when the team edits a row
-- -----------------------------------------------------------------------------
create or replace function public.project_inquiries_set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists project_inquiries_set_updated_at on public.project_inquiries;
create trigger project_inquiries_set_updated_at
  before update on public.project_inquiries
  for each row
  execute function public.project_inquiries_set_updated_at();

-- Trigger functions are not meant to be called through the API.
revoke execute on function public.project_inquiries_before_insert()    from public, anon, authenticated;
revoke execute on function public.project_inquiries_set_updated_at()   from public, anon, authenticated;

-- -----------------------------------------------------------------------------
-- 5. Access control
-- -----------------------------------------------------------------------------
alter table public.project_inquiries enable row level security;

-- The public API roles get nothing: no table privileges and no RLS policies.
revoke all on table public.project_inquiries from anon, authenticated;

-- The website server writes with the secret / service-role key. Granted
-- explicitly because new projects may not auto-grant privileges on new tables.
grant select, insert, update, delete on table public.project_inquiries to service_role;

commit;

-- -----------------------------------------------------------------------------
-- Verify (optional, run separately after the migration):
--
--   select relrowsecurity from pg_class where oid = 'public.project_inquiries'::regclass;  -- true
--   select grantee, privilege_type from information_schema.role_table_grants
--    where table_schema = 'public' and table_name = 'project_inquiries';
--   select * from public.project_inquiries order by created_at desc limit 20;
-- -----------------------------------------------------------------------------
