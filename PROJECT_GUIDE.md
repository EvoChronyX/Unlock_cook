# Suvai Project Guide

This guide describes the current code, the services it depends on, how the main flows work, and how to run the project. Suvai uses Next.js for both the browser UI and server API, Supabase for identity/data/storage, and Groq for optional AI features.

## 1. What “frontend and backend in Next.js” means

The **frontend** is the part rendered in a browser: pages, buttons, forms, recipe cards, and interactive state. Most screens are in `src/app/**/page.tsx`; reusable pieces are in `src/components/`. Files marked `'use client'` run interactive React code in the browser.

The **backend** is server-side code that can safely verify sessions, validate requests, use private keys, call AI providers, and access the database. In this app it is implemented by Next.js Route Handlers in `src/app/api/**/route.ts`, plus shared server modules in `src/lib/`.

Both run inside one Next.js project and are deployed together, but they are still different parts of the application:

```text
Browser page/component
    -> request to /api/...
    -> Next.js Route Handler (server)
    -> Supabase and/or Groq
    -> JSON response to browser
```

For example, the browser must not call Groq with a private key. It sends a request to a server route; that route reads `GROQ_API_KEY`, calls Groq, validates the response, and returns safe data to the browser.

## 2. Current account and chef workflow

1. A user signs in with Google OAuth or with an email/password account through Supabase Auth. Email signup and sign-in are separate actions.
2. The database trigger creates a `profiles` row with `is_cook = false`.
3. The user explicitly confirms **Become Chef** in the header.
4. The client calls `POST /api/profile/become-chef`. The server verifies the Supabase session and calls the restricted `become_cook()` database function.
5. The updated profile is fetched from the server. Chef-only publishing is not unlocked just by changing a browser flag.

Important files:

- `src/context/AuthContext.tsx` loads the Supabase session/profile and exposes sign-in, sign-out, and Become Chef actions to components.
- `src/lib/supabase/client.ts` creates the browser Supabase client.
- `src/lib/supabase/server.ts` creates a request-scoped server client and handles auth cookies.
- `middleware.ts` refreshes Supabase cookies during app navigation.
- `src/app/login/page.tsx` starts email or Google sign-in.
- `src/app/auth/callback/route.ts` exchanges the OAuth/email callback code for a session.
- `src/app/api/profile/become-chef/route.ts` calls the role-promotion function.
- `src/components/layout/Header.tsx` asks for confirmation and displays errors.

The trusted role is stored in the database. Ordinary profile updates cannot grant chef privileges.
For immediate email/password signup, disable **Confirm email** for the Email provider in Supabase Auth settings. The signed-in user's name is shown beside the account icon; profile photos are not used in the UI, which displays a Suvai wordmark placeholder instead.

## 3. Recipe sharing, audio, and AI

### Guided recipe input

`src/app/share/page.tsx` contains an eight-section wizard for a recipe name, description, ingredients, alternatives, procedure, note, category, and cooking time. Its microphone uses browser speech recognition where supported; users can edit recognized text or type manually.

When the user asks to verify the recipe:

1. The page combines the entered/recognized fields into a transcript and calls `POST /api/recipes/structure`.
2. `src/app/api/recipes/structure/route.ts` checks that the current user is a chef and calls `structureRecipeWithAI`.
3. `src/lib/recipe-ai.ts` sends the transcript to Groq and validates its JSON with Zod. The prompt tells the model not to invent missing amounts or steps.
4. The page displays the structured ingredients, ordered steps, and any clarification questions for review. If AI is unavailable, the error is shown and the user can still edit the manual draft.
5. The user explicitly clicks **Publish Dish**. The browser sends the reviewed data to `POST /api/recipes`; it is not saved to `localStorage`.

At final review, recorded clarification speech is transcribed directly into the answer field; the answer is not sent to the recipe-structuring model as if it were a complete recipe. The user can ask the model to update the draft with the original recipe plus the answer. Audio storage is optional and its failure does not block publishing the written recipe. Estimated cooking time is selected from presets or entered as whole minutes.

### Original audio and transcription

Speech recognition and audio recording are different:

- **Browser speech recognition** turns speech into text while a user fills in the wizard.
- **MediaRecorder** captures an audio file. The verification screen has an optional recorder for the full spoken recipe.
- **Groq Whisper transcription** turns that recorded file into text.
- **Supabase Storage** stores the audio file in the `recipe-audio` bucket.

The publish action sends recorded audio as multipart form data to `POST /api/recipes/transcribe`. That server route verifies the chef session, checks file type/size, calls Groq Whisper, and stores the original audio under a user/recipe-scoped key. The resulting transcript and storage key are included in the recipe publish request. When no audio is recorded, the guided text remains the original transcript.

The active audio path is `src/app/share/page.tsx` → `src/app/api/recipes/transcribe/route.ts` → Groq and Supabase Storage. The older `src/lib/audio-storage.ts` and `src/lib/transcription.ts` fallback modules have been retired; they are not used by the active app.

### Cooking assistant and spoken reviews

- `src/app/recipe/[id]/cook/page.tsx` calls `POST /api/assistant/question` for recipe-aware cooking questions.
- `src/app/api/assistant/question/route.ts` loads the published recipe from Supabase, sends its actual ingredients/steps and the question to Groq, and returns an explicit unavailable error when Groq is not configured.
- The cooking page can use browser speech recognition for a spoken review. `POST /api/recipes/reviews/extract` extracts a rating/review from the transcript. The user reviews/edits it before saving.
- `POST /api/recipes/[id]/reviews` saves a review and cooking session together using a database function.

General cooking suggestions must not be presented as if they were details from the recipe author.

## 4. Recipe data and the database

The active persistence layer is Supabase PostgreSQL, accessed through the Supabase client—not Prisma.

The app does not create database tables just by connecting to Supabase. Run the full contents of `supabase/migrations/20261129000000_initial_schema.sql` once in the project's Supabase SQL Editor. It creates:

- `profiles`, `recipes`, `ingredients`, and `recipe_steps`
- `reviews`, `cooking_sessions`, `saved_recipes`, and `analytics_events`
- indexes, Row Level Security policies, and the `become_cook()` role function
- transactional `publish_recipe(...)` and `submit_recipe_review(...)` functions
- public `recipe-audio` and `recipe-images` Storage buckets with scoped upload policies

It also backfills profiles for existing Supabase Auth users and installs a trigger to create a profile for each new user. A `PGRST205` “table not found” error means this SQL has not been run on the Supabase project configured in `.env.local`, or the app points to a different project.

The role field defaults to false. The publish endpoint verifies the session and chef role, and the database publication function derives the owner from the authenticated identity. Recipe review and cooking-session writes are atomic.

Useful data-flow files:

- `src/app/api/recipes/route.ts` lists published recipes and validates chef-only publishing.
- `src/app/api/recipes/[id]/route.ts` loads a recipe detail.
- `src/lib/recipe-query.ts` defines the common Supabase relation selection.
- `src/lib/recipe-mapper.ts` converts database rows into the UI's `RecipeData` type.
- `src/hooks/use-recipes.ts` loads recipes from the API for client pages.
- `src/app/api/saved-recipes/route.ts` lists a user's saved recipes.
- `src/app/api/recipes/[id]/save/route.ts` reads, adds, or removes a saved recipe.
- `src/app/api/dashboard/route.ts` calculates a chef's real recipe and activity metrics.
- `src/app/api/recipes/[id]/events/route.ts` records share/view events.

`src/lib/constants.ts` still defines UI types and seed/example data. The live pages use API responses rather than silently mixing that seed data into database results. An empty database can therefore show empty states until recipes have been published.

### What happened to `src/lib/db.ts`?

`src/lib/db.ts` was the old Prisma client singleton. It created a Prisma client for routes that queried a local PostgreSQL database. The active application now uses Supabase directly, so the unused Prisma module, old Prisma routes, schema, seed script, and dependencies have been removed. This does not mean the backend disappeared: the Next.js API routes and Supabase database remain the backend.

## 5. Main application files

| File/folder | Responsibility |
|---|---|
| `src/app/page.tsx` | Home feed, fetched from the recipe API |
| `src/app/explore/page.tsx` | Recipe search, language/category filters |
| `src/app/rankings/page.tsx` | Ranking UI based on fetched recipe metrics |
| `src/app/kitchen/page.tsx` | Authenticated account, chef dashboard, saved recipes |
| `src/app/login/page.tsx` | Supabase email/Google login |
| `src/app/share/page.tsx` | Guided voice/text draft, AI review, optional audio, publish |
| `src/app/recipe/[id]/page.tsx` | Database-backed recipe detail, sharing and saving |
| `src/app/recipe/[id]/cook/page.tsx` | Guided cooking, assistant questions, review submission |
| `src/components/layout/` | Shared header, navigation, and app shell |
| `src/components/recipe/RecipeCard.tsx` | Reusable recipe-card UI |
| `src/lib/constants.ts` | Shared TypeScript data shapes and sample data |
| `src/lib/ratings.ts` | Rating/trending score calculations |
| `src/test/` | Unit tests for recipe schema and mapping |
| `supabase/migrations/` | SQL schema and database access policies |

## 6. Run locally or with Docker

### Local development (PowerShell)

```powershell
Copy-Item .env.example .env.local
```

Fill in the Supabase project URL and publishable key. Add `GROQ_API_KEY` to enable AI. Then:

```powershell
npm ci --legacy-peer-deps
npm run dev
```

Open `http://localhost:3000`. Configure the local OAuth redirect URL in Supabase as described in `README.md`.

### Docker

Docker builds an isolated image with Node.js, the production Next.js build, and the files it needs to run. Compose starts that image and forwards host port `3000` to container port `3000`. This project now uses hosted Supabase for PostgreSQL and Storage, so Compose does **not** create a local `db` container.

```powershell
Copy-Item .env.example .env
# Edit .env and enter Supabase values; Groq is optional.
docker compose up --build
```

Open `http://localhost:3000`; stop the foreground process with `Ctrl+C`, or run `docker compose down`. The public Supabase URL/key are build arguments because Next.js embeds `NEXT_PUBLIC_*` values into browser JavaScript during the build. Rebuild after changing those values.

Private values such as `GROQ_API_KEY` are runtime environment variables and must not use a `NEXT_PUBLIC_` prefix. Do not commit `.env` or `.env.local`.

### What if I have no credentials yet?

The app can build and start without Supabase/Groq, but sign-in and database-backed features need Supabase credentials. Groq-dependent endpoints return an explicit configuration error. A chef with Supabase configured can still create a manual draft if Groq is unavailable.

## 7. Is this a prototype or a full backend?

It is a working full-stack **prototype**: authenticated pages and API routes are connected to the hosted database, and the core recipe, review, saved-recipe, dashboard, and AI paths are implemented. It still needs live testing with real Supabase/Groq credentials, browser/device testing, deployment configuration, and a production security/operations review before being treated as production-ready.

The AI is an API call to Groq, not a model trained or hosted inside the Next.js app. A separate self-hosted model could be added later as another server-side service; it is not required for this prototype.
