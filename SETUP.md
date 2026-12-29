# Going live

About 30 minutes, once. You need three free accounts: GitHub (done), Supabase and Vercel.

## 1. Supabase (database and sign-in)

1. Go to https://supabase.com, sign in with GitHub, and click **New project**. Name it `coding-u`, pick a strong database password (save it), and choose the region nearest your learners (for the Philippines: Singapore).
2. When it's ready, open **SQL Editor > New query**, paste all of `supabase/migrations/0001_init.sql`, and click **Run**. Then do the same with `supabase/seed.sql` (it creates the January 2027 cohort).
3. Open **Authentication > Sign In / Providers**:
   - Keep **Email** on.
   - Turn **off** "Allow new users to sign up". The portal is invite-only; admins add people from the Admin page.
4. Optional, and only after you set up your own email sender (step 4 below; Supabase locks templates until then): open **Authentication > Emails > Magic Link** and replace the template body with the one below. It lets sign-in links work on any device and adds a 6-digit code. The default template works too, as long as learners open the link in the same browser.

   ```html
   <h2>Sign in to Coding U</h2>
   <p><a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email">Sign in</a></p>
   <p>Or enter this code on the sign-in page: <strong>{{ .Token }}</strong></p>
   <p>The link works once and expires soon.</p>
   ```

5. Open **Project settings > API** and copy three values for step 2: the Project URL, the `anon` public key, and the `service_role` key (keep this one secret).

## 2. Vercel (the website)

1. Go to https://vercel.com, sign up with GitHub, click **Add New > Project**, and import `coding-u-portal`.
2. Before clicking Deploy, open **Environment Variables** and add:

   | Name | Value |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | Supabase Project URL |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase `anon` key |
   | `SUPABASE_SERVICE_ROLE_KEY` | Supabase `service_role` key |
   | `NEXT_PUBLIC_SITE_URL` | Your site address, e.g. `https://coding-u-portal.vercel.app` |

3. Click **Deploy**. Vercel gives you the address; if it differs from what you entered, update `NEXT_PUBLIC_SITE_URL` and redeploy.
4. Back in Supabase, **Authentication > URL Configuration**: set **Site URL** to the same address, and add `https://YOUR-ADDRESS/auth/confirm` under **Redirect URLs**.

## 3. Make yourself admin

1. In Supabase, **Authentication > Users > Add user > Create new user**: your email, tick "Auto confirm".
2. **SQL Editor**, run (with your email):

   ```sql
   update public.profiles set role = 'admin', full_name = 'Kelvin Rigor' where email = 'you@example.com';
   ```

3. Sign in on the site with your email. You land on the Admin page, where you invite learners.

## 4. Before the first cohort

- **Email limits.** Supabase's built-in email only sends a few messages per hour, which is fine for testing but not for a cohort. Connect a sender under **Authentication > Emails > SMTP Settings** (for example Resend or Brevo, both with free tiers).
- **Domain.** When you buy one, add it in Vercel under **Settings > Domains**, then update `NEXT_PUBLIC_SITE_URL` and the Supabase URLs to match.

## Adding content

Program content lives in `content/<program>/`:

- `syllabus.json`: the 10-week curriculum (objectives, daily plan, weekly assessment, practice scenarios, grading weights).
- `program.ts`: which lessons, cases and checks belong to each week, and pass marks. Keep item ids when moving items, because saved scores use them. A week with no items shows its syllabus and a "coming soon" note.
- `lessons.ts`: lesson bodies (HTML).
- `cases.json`: case records and answer keys (keys never reach the browser).
- `checks.json`: knowledge-check questions and answers.

Push to GitHub and Vercel redeploys automatically.
