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

Docker builds an isolated image with Node.js, the production Next.js build, and the files it needs to run. Docker Compose starts the Next.js app and forwards a host port (default `3000`) to port `3000` inside the container.

#### How many containers does this project use?

The current `docker-compose.yml` defines **one service: `app`**, so the current application setup needs one container. The frontend pages and Next.js API routes both run in that same container; there is not a separate frontend or API container.

During the last check of this workspace, Docker showed two running containers: `cook_app-app-1` and `suvai-db`. Only `app` is defined in the current Compose file. `suvai-db` is a leftover database container from an earlier setup, not a dependency of the current app. It has a named Docker volume called `cook_app_pgdata` containing its database files. The app now uses the hosted Supabase project configured in `.env`, not this local PostgreSQL container. Keep the old database volume unless you are certain you no longer need its data.

Use these commands to see the current Compose services and containers:

```powershell
docker compose config --services
docker compose ps -a
```

The first command should list only `app`. A container shown by `ps -a` for a service that is no longer in the Compose file is an orphan/leftover container. Removing a container is not the same as removing its data volume. Avoid `docker compose down --volumes` and `docker volume rm cook_app_pgdata` unless you deliberately want to permanently delete that local database data.

#### Recreate and run the app container

Run these commands from the project folder in PowerShell. They stop and remove only the app container, rebuild its image without using cached build layers, and start a fresh app container. They do not delete the old database container or any Docker volumes.

```powershell
docker compose stop app
docker compose rm --force app
docker compose build --no-cache app
docker compose up --detach --force-recreate app
docker compose ps
docker compose logs --follow app
```

Open `http://localhost:3000` (or `http://localhost:<APP_PORT>` if `APP_PORT` is set in `.env`). Press `Ctrl+C` to stop viewing logs; this does not stop the container. Stop the app with `docker compose stop app`. To remove only its container later, use `docker compose rm --force app` after stopping it.

If you intentionally want to remove the unused `suvai-db` container as well, first confirm its data is no longer needed. `docker rm --force suvai-db` removes that container but leaves the named `cook_app_pgdata` volume in place. Do not remove the volume unless you want to permanently erase the local database data.

#### How Docker connects to Supabase and Groq

Docker does not run or automatically configure Supabase. It runs the Next.js application; the app connects over the network to the Supabase project and Groq service:

```text
Browser ──> app container (Next.js pages and API routes)
   └──────> Supabase project (browser auth/data requests)
app container ──> Supabase project (server-side database/storage requests)
app container ──> Groq (AI and audio transcription, when configured)
```

Compose reads the `.env` file beside `docker-compose.yml`. The Supabase URL and publishable key are passed as build arguments because Next.js embeds `NEXT_PUBLIC_*` settings into browser code at build time; rebuild after changing either value. `GROQ_API_KEY` is passed to the running server container and stays server-side. Never put a private Groq key or a Supabase `service_role` key in a `NEXT_PUBLIC_*` variable.

This connection works only after the required external setup is complete; starting Docker does not make the app fully configured “without intervention”:

1. Put the correct Supabase project URL and publishable key in `.env`. Add `GROQ_API_KEY` to enable AI features.
2. Run `supabase/migrations/20261129000000_initial_schema.sql` in that same Supabase project's SQL Editor. Docker does not create tables, policies, functions, or Storage buckets.
3. Configure Supabase Auth providers and allowed redirect URLs for the URL where the app is opened (for local use, include `http://localhost:3000/auth/callback`). Google OAuth also needs its provider credentials configured in Supabase.
4. Open the app and test sign-in, recipe loading/publishing, and AI features. A successful image build only verifies that the application compiled; it does not prove that Supabase credentials, schema, Auth settings, or Groq access are valid.

The app's browser-side Supabase client and server-side API routes both use the same project URL and publishable key. Supabase Auth sessions and Row Level Security control access; the app does not connect to a local database port. If the project URL/key points to the wrong Supabase project, the app will read/write that other project or report missing tables.

To create the `.env` file for a first run:

```powershell
Copy-Item .env.example .env
# Edit .env and enter Supabase values; Groq is optional.
docker compose up --build
```

Open `http://localhost:3000`. The command above runs in the foreground; press `Ctrl+C` to stop it. For a background container, use `docker compose up --detach --build` and follow its output with `docker compose logs --follow app`. Do not commit `.env` or `.env.local`.

### What if I have no credentials yet?

The app can build and start without Supabase/Groq, but sign-in and database-backed features need Supabase credentials. Groq-dependent endpoints return an explicit configuration error. A chef with Supabase configured can still create a manual draft if Groq is unavailable.

## 7. Host the complete app online for free

### One deployment or separate frontend and backend?

For this project, use **one Next.js deployment on Netlify**. Netlify supports the Next.js App Router, middleware, and route handlers. Its Next.js adapter runs the server-rendered pages and `/api/**` handlers using Netlify Functions and Edge Functions; you do not need a second frontend host or a separately deployed API server.

Supabase and Groq are still separate hosted services:

```text
Browser ──> Netlify deployment (pages + Next.js API routes/functions)
   └──────> Supabase (Auth, PostgreSQL, Storage)
Netlify functions ──> Supabase and Groq
```

The Supabase publishable key is intended for browser use; Row Level Security and the database policies protect data. The Groq API key must be available only to server-side functions. Do not create a static-only export: the app needs server route handlers for authentication, recipe operations, AI, and transcription.

### Free-tier expectations

A prototype can be hosted at no monthly cost using Netlify Free, Supabase Free, and Groq's available API limits. This is not a guarantee of uninterrupted, unlimited, or production-grade service; provider quotas and terms can change:

- **Netlify Free** has a monthly usage-credit limit. Deploys, compute, requests, and bandwidth consume credits; the site may be limited or paused after reaching its allowance. Check the [current Netlify pricing](https://www.netlify.com/pricing/).
- **Supabase Free** currently includes limited database and file storage and may pause projects after a week of inactivity. Check [Supabase pricing and current limits](https://supabase.com/pricing).
- **Groq** applies model-specific request/token limits and audio quotas. Requests can fail with rate-limit errors when a quota is reached; check the [current Groq limits for your account](https://console.groq.com/docs/rate-limits).
- **Email authentication** needs special care. Supabase's default SMTP is intended for testing, may send only to project team members, and is currently limited to 2 messages per hour. Public email confirmation requires a configured SMTP provider; see [Supabase's SMTP setup](https://supabase.com/docs/guides/auth/auth-smtp). Disabling email confirmation allows instant signup but does not verify that a person owns the email address, so it is not recommended for a public service.

### Deploy to Netlify

1. **Check the app before deploying.** From the project folder run:

   ```powershell
   npm ci --legacy-peer-deps
   npm run lint
   npm test
   npm run build
   ```

   Fix any failures before continuing. Make sure `.env` and `.env.local` are not committed; enter credentials in Netlify instead.

2. **Use the Supabase project that should hold production data.** If the project already contains the recipes and profiles you want, keep using that project. For a brand-new Supabase project, run `supabase/migrations/20261129000000_initial_schema.sql` once in its SQL Editor. Do not rerun the initial migration on an existing populated database. Confirm the `profiles`/`recipes` tables and `recipe-audio`/`recipe-images` buckets exist.

3. **Push the app to GitHub.** Commit and push the source to the repository/branch you want Netlify to deploy. Never commit `.env`, a Groq key, or a Supabase `service_role` key.

4. **Create the Netlify site.** Sign in to Netlify, choose **Add new site → Import an existing project**, connect GitHub, and select this repository and branch. Netlify should detect Next.js. Keep its suggested Next.js build/publish configuration; use `npm run build` as the build command if it asks, and do not configure a static export. Netlify's adapter supports the app's App Router, middleware, and API route handlers without a separate backend deployment. See [Next.js on Netlify](https://docs.netlify.com/build/frameworks/framework-setup-guides/nextjs/overview/).

5. **Add environment variables before the first production build.** In the site's environment-variable settings, add:

   | Name | Value / purpose | Scope |
   |---|---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | URL of the Supabase project this app should use | Builds and Functions |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | That project's publishable/anon key | Builds and Functions |
   | `GROQ_API_KEY` | Secret key from Groq; keep it server-side | Functions |
   | `GROQ_MODEL` | Optional; the app has a default if omitted | Functions |
   | `NODE_VERSION` | `22` | Builds |
   | `NPM_FLAGS` | `--legacy-peer-deps` | Builds |

   If Netlify does not offer scope selection on your plan, use its default/all scopes. The `NEXT_PUBLIC_*` values are intentionally included in browser code and are baked into the Next.js build, so redeploy after changing them. `GROQ_API_KEY` must be available at function runtime and must never have a `NEXT_PUBLIC_` prefix. Netlify explains [environment-variable scopes](https://docs.netlify.com/build/configure-builds/environment-variables/) and [Node/npm build settings](https://docs.netlify.com/build/configure-builds/manage-dependencies/).

6. **Deploy and get the public URL.** Start the production deploy and wait for Netlify's deploy log to report success. Netlify provides an HTTPS URL such as `https://your-site-name.netlify.app`; no custom domain is needed for a prototype. When environment variables are changed, trigger a new deploy so the public Supabase values are rebuilt into the client bundle.

7. **Allow the production callback in Supabase Auth.** In Supabase **Authentication → URL Configuration**, set the Site URL to the Netlify production URL and add this exact URL to the redirect allow list:

   ```text
   https://your-site-name.netlify.app/auth/callback
   ```

   Add each preview URL separately if testing OAuth on deploy previews. For Google sign-in, configure the Google provider in Supabase and put the callback URI shown by Supabase into the Google OAuth client's **Authorized redirect URIs**. That Google-to-Supabase callback is different from the Netlify `/auth/callback` URL. See [Supabase redirect URL guidance](https://supabase.com/docs/guides/auth/redirect-urls).

8. **Set up email signup intentionally.** For public email/password registration with email confirmation enabled, configure a custom SMTP provider in Supabase and verify its templates/redirects. For an invite-only prototype, Google sign-in avoids the default SMTP restriction. Turning off email confirmation makes email signup immediate as the current app expects, but means unverified email addresses can register.

### Online end-to-end test checklist

Use the HTTPS Netlify URL in a desktop browser (Chrome/Edge recommended for browser speech features). Check each actual flow; a successful deploy only proves the build completed.

1. Open the home page and confirm the recipe feed loads without an API error.
2. Test Google sign-in and sign-out. Test email/password signup and login according to the email-confirmation choice above. Confirm the browser returns to the Netlify site after OAuth.
3. Confirm a new account has a profile, then use **Become Chef** and check chef-only pages/actions become available.
4. Create a recipe using the AI structuring flow, review it, publish it, and verify it appears in the feed and detail page. Also test a manually edited recipe if the AI quota is unavailable.
5. Test recipe search, saved recipes, the kitchen dashboard, cooking assistant, and review/cooking-session submission.
6. Record and transcribe a short audio sample, check the text, and verify the optional object appears in the `recipe-audio` bucket. Check the browser microphone permission and test both supported and typed-input fallback paths.
7. Test with two accounts: confirm each account can access its own protected actions and cannot edit another user's profile or private data. Check Netlify Function logs and Supabase Auth/API/Storage logs for errors; never paste secret values into logs or support requests.

### Netlify-specific audio limitation

The app's transcription route accepts recordings up to 20 MB, but Netlify's synchronous function request limit is 6 MB; binary uploads effectively top out around 4.5 MB after encoding overhead. On Netlify, keep recordings below about 4 MB until the upload flow is redesigned. Larger uploads may fail before the route's 20 MB check runs. To support larger recordings reliably, change the flow to upload directly from the browser to Supabase Storage and then have the server process the stored object, or use a host with a suitable request limit. See [Netlify Function limits](https://docs.netlify.com/build/functions/configuration/).

The app's Groq transcription call also has a 60-second timeout, so slow provider responses can approach Netlify's synchronous function execution limit. Test transcription on the deployed site rather than assuming it works because local Docker works. The current migration makes the recipe audio bucket public; do not upload private recordings unless the bucket/policies are changed to private.

### Where to look when a deployed feature fails

- **Deploy/build failure:** Netlify **Deploys → Deploy log**; confirm Node 22, `NPM_FLAGS`, and the required environment variables are set.
- **Page loads, but a `/api/...` request fails:** Netlify Function logs; verify the Supabase/Groq runtime variables and the relevant Netlify function limit.
- **Supabase table, Auth, or Storage error:** check the project URL/key, confirm you used the intended Supabase project, and inspect its Auth/API/Storage logs and policies.
- **Google returns to an error page:** compare the exact Netlify `/auth/callback` URL in Supabase's allow list and the provider callback URI in Google Cloud.
- **AI or transcription unavailable:** verify `GROQ_API_KEY`, model access, and the account's current rate limits. Manual recipe editing still depends on Supabase being available.

## 8. Is this a prototype or a full backend?

It is a working full-stack **prototype**: authenticated pages and API routes are connected to the hosted database, and the core recipe, review, saved-recipe, dashboard, and AI paths are implemented. It still needs live testing with real Supabase/Groq credentials, browser/device testing, deployment configuration, and a production security/operations review before being treated as production-ready.

The AI is an API call to Groq, not a model trained or hosted inside the Next.js app. A separate self-hosted model could be added later as another server-side service; it is not required for this prototype.
