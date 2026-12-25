# Sakshi's Christmas surprise 🎄

A premium, interactive Christmas journey built with Next.js (App Router), React, TypeScript,
Tailwind CSS, Framer Motion and Supabase.

The public experience is completely anonymous — nothing is stored or sent until she
knowingly taps the final **Answers bhejo** button on the last screen.

---

## Quick start (local)

Requires **Node 20+** (Node 22 recommended).

```bash
npm install
cp .env.example .env.local   # Windows: copy .env.example .env.local
# fill .env.local (see below)
npm run dev
```

Open <http://localhost:3000>.

Other scripts:

```bash
npm run typecheck   # tsc --noEmit
npm run build       # production build
npm run start       # run the production build
```

---

## Environment variables

Copy `.env.example` to `.env.local` and fill everything in. `.env*` files are git-ignored
(except `.env.example`).

| Variable | Required | What it is |
| --- | --- | --- |
| `SECRET_PASSWORD` | yes | The password Sakshi must guess. Checked **server-side only** — never shipped to the browser. Case-insensitive. |
| `PASSWORD_HINT` | yes | The hint shown on the password screen. |
| `TOKEN_SECRET` | yes | Any long random string. Signs the "unlocked" cookie. |
| `SUPABASE_URL` | yes | Supabase → Project Settings → API → Project URL. |
| `SUPABASE_SERVICE_ROLE_KEY` | yes | Supabase → Project Settings → API → `service_role` key. **Never** prefix with `NEXT_PUBLIC_`. |
| `ADMIN_PASSWORD` | yes | Password for the private `/admin` dashboard. |
| `ADMIN_SESSION_SECRET` | yes | Any long random string. Signs the admin session cookie. Falls back to `TOKEN_SECRET` if empty. |

Generate a random secret quickly:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## Password & hint

Set `SECRET_PASSWORD` and `PASSWORD_HINT` in `.env.local` (and in Vercel later).
Validation happens in [`app/api/unlock/route.ts`](app/api/unlock/route.ts) using a
constant-time comparison, with in-memory rate limiting (8 attempts / minute / IP).
The correct password is **never** present in any client bundle.

---

## The Christmas letter

Edit `LETTER_FALLBACK` in [`lib/content.ts`](lib/content.ts) (marked `EDIT ME`).
The app always uses this value; `.env.local` does not override the letter.

All other copy also lives in `lib/content.ts` — edit wording there.

---

## Supabase setup

1. Create a project at <https://supabase.com>.
2. Open **SQL Editor → New query**, paste the contents of [`schema.sql`](schema.sql), and run it.
   This creates four tables (`submissions`, `question_answers`, `section_feedback`,
   `game_activity`) with foreign keys, indexes and cascade deletes.
3. Copy **Project URL** and the **service_role** key into `.env.local`.
4. RLS is enabled on every table with **no public policies**, and `anon` / `authenticated`
   are explicitly revoked. The public key can read and write nothing; all access happens
   through server routes using the service-role key.

Duplicate submissions are prevented by the unique `session_id` constraint — a repeat send
returns `{ ok: true, duplicate: true }` instead of writing a second row.

### Data collected

Only what she explicitly submits: selected options, written answers, per-question comments,
dating-app opinion + comment, section feedback, gifts opened, stars found, meetup response,
timestamps and completion status. No keystrokes, mouse movements or extra personal data.

---

## Admin dashboard

The dashboard lives at **`/admin`** and is **not linked** anywhere on the public site.

Set `ADMIN_PASSWORD` and `ADMIN_SESSION_SECRET` before using it. It provides:

- Total / completed / incomplete counts and the latest submission time
- A list of submissions; tap one to read every answer with readable labels
- Gifts and stars progress, meetup response, timestamps
- Delete a submission, export all data as CSV, and refresh

It is protected by an HMAC-signed, HttpOnly, `SameSite=Strict` cookie (8-hour session) and
the admin routes are rate-limited against password guessing.

---

## Deploying to Vercel

1. Push this project to a **private** GitHub repository.
2. Import it in Vercel (<https://vercel.com/new>).
3. Add **all** environment variables from `.env.example` in
   **Project → Settings → Environment Variables** (Production + Preview).
4. Deploy.

> Deployment is **not** done automatically — it requires your Supabase and Vercel accounts.
> Everything that needs your credentials is listed above.

---

## Project structure

```
app/
  page.tsx                     server component: reads env, renders the experience
  experience.tsx               orchestrator: per-step theme, environment, transitions
  layout.tsx                   fonts, metadata, viewport
  globals.css                  design system (Tailwind v4 @theme + custom CSS)
  admin/                       private dashboard (page + login + dashboard)
  api/
    unlock/route.ts            server-side password check + rate limit
    submit/route.ts            validated, atomic submission
    admin/…                    login, submissions list/detail/delete, CSV export
components/
  atmosphere/                  snowfall, tree + lights, confetti, sparkles
  ui/                          Stage, Button, Chip, Field, ProgressBar, Reveal,
                               GiftBox, Envelope, MusicToggle
  sections/                    the 11 journey sections
lib/
  types.ts  content.ts  steps.ts  store.tsx  submit.ts
  supabase.ts  unlock-session.ts  admin-auth.ts  rate-limit.ts
  music.ts  utils.ts  admin-labels.ts
schema.sql                     Supabase schema
```

---

## Notes

- The whole journey is keyboard- and screen-reader-friendly, respects
  `prefers-reduced-motion`, works from 320px up, and needs no hover to function.
- Background music never autoplays — it is generated with the Web Audio API and only starts
  when the music toggle is tapped.
