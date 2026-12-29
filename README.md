# Coding U portal

Invite-only learning portal for medical coding programs. First program: **Profee to SDS and Observation Coding**.

- Public home page (`/`, signed out) and course pages (`/courses/<slug>`), written in each program's `publicPage`
- Passwordless sign-in (email link or 6-digit code), invite-only
- Study path: each module opens as soon as the one before it is passed
- Lessons, auto-graded knowledge checks, and a case player where every code needs a quoted proof from the record
- 2 tries per graded item, latest score counts; instructors can grant retakes
- Instructor cohort view, admin invites, cohorts and CSV export

Stack: Next.js 15 (App Router), Supabase (Postgres, auth, row-level security), Vercel.

**To go live, follow [SETUP.md](SETUP.md).**

## Local development

```bash
cp .env.example .env.local   # fill in your Supabase values
npm install
npm run dev
```

Grading runs on the server (`app/actions.ts`, `lib/grading.ts`); answer keys stay server-side.
