# Suvai

Suvai is a voice-first recipe sharing app built with Next.js 15. The interface and server API run in one Next.js application; Supabase provides authentication, PostgreSQL, and audio storage, while Groq provides optional AI features.

## What the app does

- Users can sign in with Google OAuth or an email/password account.
- New accounts start as regular users. A signed-in user can confirm **Become Chef** to unlock recipe publishing.
- Chefs can enter a recipe through the guided voice/text workflow, review an AI-structured draft, and publish it.
- Published recipes, reviews, saved recipes, cooking sessions, and activity metrics use Supabase.
- Recipe structuring, recorded-audio transcription, spoken review extraction, and cooking Q&A use Groq on the server.

## Configure Supabase

1. Create a Supabase project. Supabase hosts the database, but the app does not create tables automatically.
2. In the project dashboard, open **SQL Editor → New query**. Copy the full contents of [`supabase/migrations/20261129000000_initial_schema.sql`](supabase/migrations/20261129000000_initial_schema.sql) into the editor and click **Run**. This creates the tables and policies. It also creates profiles for existing Google/email users and automatically creates one for each new account.
3. In **Authentication → URL Configuration**, set the local site URL to `http://localhost:3000` and add `http://localhost:3000/auth/callback` as a redirect URL. Add your deployed URL before deployment.
4. Enable Google under **Authentication → Providers** if you want Google sign-in. For immediate email/password signup without confirmation emails, disable **Confirm email** for the Email provider. With confirmation enabled, Supabase will not return an active session immediately after signup.
5. Copy the project URL and publishable key from **Project Settings → API**.

The migration creates the profile/recipe tables, row-level security policies, role-promotion function, transactional recipe/review functions, and `recipe-audio` / `recipe-images` Storage buckets. After it succeeds, verify `profiles` and `recipes` appear in the Supabase **Table Editor**. A `PGRST205` “table not found” error means the schema has not been applied to that project (or the app is configured for a different project).

## Run locally

Use Node.js 22 or newer.

Use PowerShell:

```powershell
Copy-Item .env.example .env.local
```

Edit `.env.local` and set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Set `GROQ_API_KEY` to enable AI routes. Then run:

```powershell
npm ci --legacy-peer-deps
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Without Supabase settings, the app can start, but sign-in, persistence, and authenticated features are unavailable. Without Groq, AI endpoints show an explicit unavailable message; users can still edit and publish a manually entered recipe when Supabase is configured.

## Run with Docker

Docker packages the Next.js application and its production dependencies into an image. Docker Compose builds and runs that image, then maps the app's port 3000 to port 3000 on your computer. The database is hosted by Supabase, so this Compose setup does not start a second local PostgreSQL server.

Copy the example environment file and add your Supabase values. `GROQ_API_KEY` is optional:

```powershell
Copy-Item .env.example .env
```

Then build and start the app:

```powershell
docker compose up --build
```

Visit [http://localhost:3000](http://localhost:3000). Stop the app with `Ctrl+C`, or run `docker compose down` in another PowerShell window. After changing the public Supabase URL or publishable key, rebuild because Next.js embeds `NEXT_PUBLIC_*` values into the browser bundle at build time:

```powershell
docker compose build --no-cache
docker compose up
```

The `.env` file is local configuration and must not be committed. Never put a Groq secret key in a `NEXT_PUBLIC_*` variable.

## Useful commands

```powershell
npm run dev
npm run build
npx tsc --noEmit
npm test
npm run test:e2e
```

## Architecture

- `src/app/**/page.tsx` contains the browser-facing pages.
- `src/app/api/**/route.ts` contains server endpoints; private Groq calls stay here.
- `src/lib/supabase/` creates browser and server Supabase clients.
- `src/lib/recipe-ai.ts` validates AI-structured recipe drafts.
- `src/lib/recipe-mapper.ts` maps database rows to the app's `RecipeData` type.
- `src/context/AuthContext.tsx` exposes the signed-in profile and chef role to client components.
- `supabase/migrations/` contains the database schema and access-control policies.
- [`PROJECT_GUIDE.md`](PROJECT_GUIDE.md) explains the application flow and key files in more detail.
