# Suvai

Suvai is a voice-first recipe sharing app built with Next.js 15. The interface and server API run in one Next.js application; Supabase provides authentication, PostgreSQL, and audio storage, while Groq provides optional AI features.

## What the app does

- Users can sign in with Google OAuth or an email/password account.
- New accounts start as regular users. A signed-in user can confirm **Become Chef** to unlock recipe publishing.
- Chefs can enter a recipe through the guided voice/text workflow, review an AI-structured draft, and publish it.
- Chefs can optionally record original audio for each ingredient; recipe pages also offer browser-generated speech.
- Published recipes, reviews, saved recipes, cooking sessions, and activity metrics use Supabase.
- Recipe structuring, recorded-audio transcription, spoken review extraction, and cooking Q&A use Groq on the server.

## Configure Supabase

1. Create a Supabase project. Supabase hosts the database, but the app does not create tables automatically.
2. In the project dashboard, open **SQL Editor → New query**. Copy the full contents of [`supabase/migrations/20261129000000_initial_schema.sql`](supabase/migrations/20261129000000_initial_schema.sql) into the editor and click **Run**. This creates the tables and policies. It also creates profiles for existing Google/email users and automatically creates one for each new account.
3. If the initial schema was already applied, apply [`supabase/migrations/20261129230000_recipe_category_others.sql`](supabase/migrations/20261129230000_recipe_category_others.sql) in the SQL Editor. For a new database, run this migration after the initial schema as well. It makes `Others` the category default, normalizes blank categories, and keeps arbitrary non-empty category labels valid.
4. Apply [`supabase/migrations/20261129231000_separate_reviews_and_cooking_completions.sql`](supabase/migrations/20261129231000_separate_reviews_and_cooking_completions.sql) after the initial schema. It keeps review submission separate from cooking-completion tracking.
5. Apply [`supabase/migrations/20261129232000_ingredient_audio.sql`](supabase/migrations/20261129232000_ingredient_audio.sql) after the initial schema. It adds per-ingredient audio storage and updates the recipe publish function.
6. In **Authentication → URL Configuration**, set the local site URL to `http://localhost:3000` and add `http://localhost:3000/auth/callback` as a redirect URL. Add your deployed URL before deployment.
7. Enable Google under **Authentication → Providers** if you want Google sign-in. For immediate email/password signup without confirmation emails, disable **Confirm email** for the Email provider. With confirmation enabled, Supabase will not return an active session immediately after signup.
8. Copy the project URL and publishable key from **Project Settings → API**.

The migration creates the profile/recipe tables, row-level security policies, role-promotion function, transactional recipe/review functions, and `recipe-audio` / `recipe-images` Storage buckets. After it succeeds, verify `profiles` and `recipes` appear in the Supabase **Table Editor**. A `PGRST205` “table not found” error means the schema has not been applied to that project (or the app is configured for a different project).

## Seed demo recipes

The optional [`supabase/seed.sql`](supabase/seed.sql) adds nine text-only demo recipes: three English, three Tamil, and three Hindi. It uploads no files, creates no Auth users, and leaves profile names and roles unchanged. Browser-generated speech continues to use the recipe text.

Before running it, create or identify three distinct Supabase Auth users. In **SQL Editor**, run `select id, display_name, preferred_language from public.profiles;`, then replace the three UUID placeholders near the top of `seed.sql` with the corresponding `profiles.id` values. Run the file in the SQL Editor after applying the schema migrations. The script is safe to rerun: it updates its stable recipe IDs and replaces their ingredients and steps.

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

Docker packages the current checkout of the Next.js application and its production dependencies into an image. Docker Compose builds and runs that image, then maps the app's port 3000 to port 3000 on your computer. The database is hosted by Supabase, so this Compose setup does not start a second local PostgreSQL server.

Compose never runs database migrations or seed scripts. `supabase/seed.sql` is manual reference data and is excluded from the Docker build context.

The image does not contain API keys. Compose reads configuration from the shell or a local `.env` file. The variable names are:

- `NEXT_PUBLIC_SUPABASE_URL` — Supabase project URL; needed for authentication and database features and embedded into the client bundle at build time.
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` — Supabase publishable key; needed for authentication and database features and embedded at build time.
- `GROQ_API_KEY` — optional server-side key for AI features; supplied at container runtime, not baked into the image.
- `GROQ_MODEL` — optional Groq model name.
- `NEXT_PUBLIC_APP_URL` — optional application URL; defaults to `http://localhost:3000`.
- `APP_PORT` — optional host port; defaults to `3000`.

To run Supabase-backed features, copy the example environment file and provide your own Supabase values. Groq is optional:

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
