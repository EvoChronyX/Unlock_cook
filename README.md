# Suvai

Suvai is a multilingual recipe-sharing app built with Next.js and Supabase, with optional Groq-powered AI. We created it to help home cooks preserve family recipes and make them easier for others to discover and follow. It supports English, Tamil, and Hindi, with voice-assisted recipe entry and hands-free cooking.

## What you can do

- Discover recipes by searching for dishes, ingredients, or cooks; filter by language and category.
- Follow recipes step by step, use voice commands to navigate, and hear browser-generated speech.
- Ask recipe-related questions in Cooking Mode and leave written or speech-assisted reviews.
- Become a chef, publish recipes, optionally add original audio recordings, and track recipe activity.
- Save recipes and explore community rankings.

Speech recognition converts spoken input to text. Browser-generated speech reads recipe text and is separate from optional original recordings.

## Screenshots

<table>
  <tr>
    <td align="center"><strong>Recipe discovery</strong></td>
    <td align="center"><strong>Recipe details and cooking</strong></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/recipe-discovery.png" alt="Suvai recipe discovery screen" width="420"></td>
    <td><img src="docs/screenshots/recipe-details.png" alt="Suvai recipe details with Cooking Mode action" width="420"></td>
  </tr>
</table>

## Run with npm

Requirements: Node.js 22 or newer and a configured Supabase project for sign-in and database features.

```powershell
Copy-Item .env.example .env.local
# Add your own configuration to .env.local.
npm ci --legacy-peer-deps
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Run with Docker Compose

Requirements: Docker Desktop with Compose. The Compose setup runs the web app in one container; the database remains hosted in Supabase.

```powershell
Copy-Item .env.example .env
# Add your own configuration to .env.
docker compose up --build
```

Open [http://localhost:3000](http://localhost:3000). Stop the app with `Ctrl+C`.

## Configuration

Provide configuration through your local `.env.local` (npm) or `.env` (Docker Compose). Do not commit these files or put secrets in the image.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL; needed for auth and persisted data. Docker builds this into the browser bundle. |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key; needed for auth and persisted data. Docker builds this into the browser bundle. |
| `GROQ_API_KEY` | Optional server-side key for AI features; passed at container runtime in Docker. |
| `GROQ_MODEL` | Optional Groq model selection. |
| `NEXT_PUBLIC_APP_URL` | Optional public app URL; defaults to `http://localhost:3000`. |
| `APP_PORT` | Optional host port for Docker; defaults to `3000`. |

Without Supabase configuration, sign-in and database-backed features are unavailable. Without Groq, AI-powered recipe structuring, transcription, spoken-review processing, and cooking Q&A are unavailable. Browser speech features depend on browser support and installed voices.

## Database and sample data

Apply the SQL files in [`supabase/migrations/`](supabase/migrations/) to your Supabase project in filename order. The optional [`supabase/seed.sql`](supabase/seed.sql) is reference sample data only: it is not run by npm or Docker Compose, and Docker excludes it from the build context.


