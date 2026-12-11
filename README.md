# Proposal site: Nithishkumar & Narendiran

The page clients see before they hire us: our work, the services we offer, the team, and a
"Start a project" form. Each form submission is saved in Supabase, and the client sees
"Thank you, we will soon reach out to you."

The site is a **static export**: `npm run build` writes plain HTML, CSS and JS to `out/`. The form
sends enquiries straight from the browser to Supabase using the **publishable** key.

## 1. Create the database table

In the Supabase Dashboard, open **SQL Editor**, then **New query**. Run these two files **in this order**.
Both are safe to run again.

1. `supabase/migrations/20261211120000_create_project_inquiries.sql` creates the table, its checks and
   the 5-per-hour limit.
2. `supabase/migrations/20261211130000_allow_public_enquiry_insert.sql` lets the publishable key
   **insert** enquiries and nothing else.

What the publishable key can and cannot do:

| Can | Cannot |
| --- | --- |
| Insert the 6 form fields | Read, update or delete any enquiry |
| | Set `status`, `internal_notes` or the timestamps |

Read enquiries in **Table Editor → project_inquiries**. Change `status` (`new`, `contacted`,
`in_discussion`, `won`, `lost`, `spam`) and add `internal_notes` as you follow up.

## 2. Environment variables

Both are **public**: they are baked into the JavaScript at build time.

| Name | Value |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Project Settings → Data API → Project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Project Settings → API Keys → **Publishable** key (`sb_publishable_...`) |

> Never put the **secret** key (`sb_secret_...`) in a `NEXT_PUBLIC_` variable. It would be visible to
> every visitor. This site doesn't need the secret key at all.

For local development, copy `.env.example` to `.env.local` and fill in both values.

## 3. Deploy on Render (Static Site)

| Field | Value |
| --- | --- |
| Root Directory | *(leave empty)* |
| Build Command | `npm ci && npm run build` |
| Publish Directory | `out` |
| Environment | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NODE_VERSION` = `22` |

If you change an environment variable, redeploy. The values are read during the build.

## Editing the content

| What | Where |
| --- | --- |
| Name, projects, services, team, LinkedIn links | `src/lib/site.ts` |
| Form fields, project-type dropdown, validation messages | `src/lib/inquiry.ts` |
| How the form saves to Supabase | `src/lib/submit-inquiry.ts` |
| Team photos | `public/team/` |
| Colours, fonts, layout | `src/app/globals.css` |

If you add, rename or remove a **project type**, change `PROJECT_TYPES` in `src/lib/inquiry.ts` **and**
the `project_inquiries_project_type_valid` check in a new SQL migration. They must match exactly.

## Scripts

```bash
npm run dev        # development server, http://localhost:3000
npm run build      # static export to ./out
npm run lint       # ESLint
npm run typecheck  # TypeScript
```
