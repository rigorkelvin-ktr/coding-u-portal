# Coding U portal

Invite-only learning portal for medical coding programs. First program: **Observation and Same-Day Surgery: Profee to Facility Coding** (10 weeks, 150 hours).

- Public home page (`/`, signed out) and course pages (`/courses/<slug>`), written in each program's `publicPage`
- Passwordless sign-in (email link or 6-digit code), invite-only
- Study path: each week opens as soon as the one before it is passed; the syllabus of every week can be read at any time
- Course player: weeks and lessons on the left, the lesson in the middle, and private notes for each page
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
