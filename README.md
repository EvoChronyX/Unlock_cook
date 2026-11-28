# சுவை Suvai – Voice-First Indian Recipe App

A mobile-first Next.js 15 application for sharing and discovering authentic Indian recipes by voice across multiple languages.

## Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS v3 + shadcn/ui |
| AI | Groq (llama-3.3-70b) |
| Database | PostgreSQL via Prisma |
| Auth/Storage | Supabase |
| Testing | Vitest + Playwright |

## Supported Languages

🇮🇳 Tamil · Hindi · Telugu · Malayalam · Kannada · English

## Colour Palette

| Token | Hex | Usage |
|---|---|---|
| Saffron | `#E87924` | Primary – mic button, CTAs |
| Teal | `#145B52` | Secondary – badges, links |
| Cream | `#FFF8EC` | Background |
| Brown | `#493126` | Body text |
| Sand | `#F3E6D1` | Surface, cards |

## Getting Started

```bash
# 1. Install dependencies
npm install --legacy-peer-deps

# 2. Copy env file and fill in values
cp .env.example .env.local

# 3. Run database migrations (requires DATABASE_URL)
npm run db:migrate

# 4. Seed demo data
npm run db:seed

# 5. Start dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
src/
├── app/                  # Next.js App Router pages
│   ├── layout.tsx        # Root layout (fonts, Toaster)
│   ├── page.tsx          # Home / feed
│   ├── explore/          # Recipe search & browse
│   ├── share/            # Voice recipe upload
│   └── kitchen/          # Saved recipes & profile
├── components/
│   ├── ui/               # shadcn/ui primitives
│   ├── layout/           # AppShell, Header, BottomNav
│   └── common/           # DemoModeBanner, LanguageFilter, StarRating
├── hooks/                # use-toast, etc.
└── lib/
    ├── utils.ts          # cn() helper
    ├── constants.ts      # Languages, categories, demo data
    └── env.ts            # Server-side env helpers
```

## Demo Mode

If `GROQ_API_KEY` is not set, the app runs in **Demo Mode** – showing static recipe cards from `src/lib/constants.ts` with no AI features.

## Scripts

```bash
npm run dev          # Development server
npm run build        # Production build
npm run test         # Vitest unit tests
npm run test:e2e     # Playwright E2E tests
npm run db:migrate   # Run Prisma migrations
npm run db:seed      # Seed the database
npm run lint         # ESLint
```

## License

MIT
