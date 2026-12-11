# Proposal site: Nithishkumar & Narendiran

The page clients see before they hire us: our work, the services we offer, the team, and a
"Start a project" form. Each form submission is saved in Supabase, and the client sees
"Thank you, we will soon reach out to you."

Stack: Next.js (frontend and backend), Supabase, GitHub, Vercel.

## 1. Create the database table

1. Open the Supabase Dashboard, then **SQL Editor**, then **New query**.
2. Paste the whole of `supabase/migrations/20261211120000_create_project_inquiries.sql` and click **Run**.
   It is safe to run again.
3. The new table is `public.project_inquiries`. Read enquiries in **Table Editor**. Change
   `status` (`new`, `contacted`, `in_discussion`, `won`, `lost`, `spam`) and add `internal_notes` as you follow up.

What the migration sets up:

- Row Level Security is on, with no policies for the public `anon` and `authenticated` roles, and their
  table privileges are revoked. The public API keys cannot read or write enquiries.
- Only the website's server writes rows, using the secret key.
- Check constraints mirror the form rules. Email is lower-cased and fields are trimmed before saving.
- One email address can send at most 5 enquiries per hour.

> Supabase's **Security Advisor** will flag `project_inquiries` as "RLS enabled, no policy". That is
> intentional. Don't "fix" it by adding a policy for `anon`: that would let anyone holding the public key
> read or write every enquiry.

## 2. Run locally

```bash
cp .env.example .env.local   # then fill in SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY
npm install
npm run dev                  # http://localhost:3000
```

Without the two variables the page still loads. The form shows "The enquiry form isn't connected yet"
and saves nothing.

## 3. Deploy to Vercel

1. Push this folder to a GitHub repository.
2. In Vercel, click **Add New Project** and import the repository. The framework is detected as Next.js.
3. Under **Settings > Environment Variables**, add `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`
   for Production and Preview.
4. Deploy. If you add the variables after the first deploy, redeploy so they take effect.

## Editing the content

| What | Where |
| --- | --- |
| Name, projects, services, stack, team, LinkedIn links | `src/lib/site.ts` |
| Form fields, project-type dropdown, validation messages | `src/lib/inquiry.ts` |
| Team photos | `public/team/` |
| Colours, fonts, layout | `src/app/globals.css` |

If you add, rename or remove a **project type**, change both `PROJECT_TYPES` in `src/lib/inquiry.ts`
**and** the `project_inquiries_project_type_valid` check in a new SQL migration. They must match exactly.

## Scripts

```bash
npm run dev     # development server
npm run build   # production build
npm run lint    # ESLint
```
