# Setting up the database

One-time setup of the free Supabase project that stores notes. About an hour.
Do steps 1–6 first. Step 7 goes last, once the site is ready to take notes, because the keys
switch on note-taking and the moderation pages on the live site.

Keep every key out of chat, email and the repo. They go only in `.env.local` (which git ignores)
and in Vercel's settings.

## 1. Secure your Supabase account

1. Sign in at [supabase.com](https://supabase.com) (GitHub sign-in is fine).
2. Account menu → **Account preferences** → **Multi-factor authentication** → add an
   authenticator app.

## 2. Create the project

1. **New project**, on the free plan.
2. **Name:** `herewithyou`.
3. **Database password:** let Supabase generate one and save it in your password manager.
   The site never uses it, but you'll want it for exports.
4. **Region:** East US (North Virginia), which is closest to where Vercel runs the site.
5. Under security options, keep **Data API** turned on. Leave the other options at their
   defaults: the setup scripts set every permission themselves.
6. Create it, then wait a couple of minutes for it to finish.

## 3. Create the tables

In the project, open **SQL Editor**. For each file below, in this order, copy it, paste it into a
new query and click **Run**. Each should say "Success. No rows returned."

On a Mac, this copies a file from the project folder:

```sh
pbcopy < supabase/migrations/20261220190000_notes.sql
```

1. `supabase/migrations/20261220190000_notes.sql`
2. `supabase/migrations/20261220210000_moderation_queue.sql`
3. `supabase/initial-notes.sql` — the notes already on the site. They arrive waiting for
   review, so nothing is public until you approve each one.

## 4. Lock down sign-in

1. **Authentication** → **Sign In / Providers**: turn off **Allow new users to sign up**. Only
   accounts you create by hand can exist.
2. **Authentication** → **Multi-Factor**: make sure **TOTP (authenticator app)** is enabled.
3. **Authentication** → **URL Configuration**: set **Site URL** to
   `https://herewithyou.jefdewitt.com`.

## 5. Create your moderator account

1. **Authentication** → **Users** → **Add user** → **Create new user**.
2. Use your email and a new, long password from your password manager. Tick **Auto Confirm User**.
3. In **SQL Editor**, run this with your email in place of the placeholder:

   ```sql
   update auth.users
   set raw_app_meta_data = raw_app_meta_data || '{"role": "moderator"}'
   where email = 'YOUR-EMAIL-HERE';
   ```

   It should say "1 row affected". The role can only be set here, so nobody can give it to
   themselves.
4. Set up your authenticator app at the first sign-in (step 6 or step 7), as soon as you can:
   until then, anyone with your password could set it up first.

## 6. Let Claude test against the project

Copy `.env.example` to `.env.local` in the project folder and fill it in:

| Name | Where to find it |
| --- | --- |
| `SUPABASE_URL` | **Project Settings** → **Data API** → Project URL |
| `SUPABASE_PUBLISHABLE_KEY` | **Project Settings** → **API Keys** → Publishable key (`sb_publishable_…`) |
| `SUPABASE_SECRET_KEY` | Same page → Secret keys → create or reveal one (`sb_secret_…`) |
| `RATE_LIMIT_SECRET` | Run `openssl rand -hex 32` in a terminal and paste the result |

Then say so in chat, without pasting any values.

## 7. Switch it on in Vercel (last)

When the site is ready to take notes:

1. Vercel → the `herewithyou` project → **Settings** → **Environment Variables**.
2. Add the same four names and values as `.env.local`. Choose **Production** only, so preview
   builds can't write to the real database. Mark `SUPABASE_SECRET_KEY` and `RATE_LIMIT_SECRET`
   as **Sensitive**.
3. **Deployments** → the latest one → **⋯** → **Redeploy**.
4. Sign in at `https://herewithyou.jefdewitt.com/admin/login` and approve the existing notes.

## If something goes wrong

- **A script fails partway:** copy the error message into chat. Don't run it a second time
  until it's sorted out.
- **Locked out of the dashboard:** your account and role can be reset from the Supabase
  dashboard, which has its own sign-in.
- **A key is exposed:** in **API Keys**, create a new secret key, delete the old one and update
  `.env.local` and Vercel.
