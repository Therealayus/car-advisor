# CarAdvisor — AI-Powered Car Shortlist Advisor

> A take-home assignment for **CarDekho Group**. Helps users move from confusion to confidence by describing car needs in natural language and receiving ranked, explained recommendations.

## Problem

Indian car buyers face overwhelming choice — hundreds of variants across dozens of brands. Traditional filter-based UIs force users to know exactly what they want before they start. Most buyers arrive with vague needs: *"something safe for my family under 15 lakh."*

## Solution

CarAdvisor replaces filters with conversation. Users describe needs in plain English; the system:

1. **Parses** requirements via AI (with regex fallback)
2. **Scores** 40+ real Indian cars using a weighted ranking engine
3. **Explains** why each car matches — building buyer confidence
4. **Remembers** search history for quick re-runs

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Presentation Layer                    │
│  Next.js Pages · shadcn/ui Components · React Hooks     │
└────────────────────────┬────────────────────────────────┘
                         │ API Routes
┌────────────────────────▼────────────────────────────────┐
│                   Application Layer                      │
│              SearchService (orchestrator)                │
└──┬──────────────┬──────────────┬────────────────────────┘
   │              │              │
┌──▼───┐    ┌────▼────┐    ┌────▼─────┐
│Domain│    │  Infra  │    │  Infra   │
│Ranking│   │ OpenAI  │    │ Prisma   │
│Parser │   │ Logger  │    │ Postgres │
└──────┘    └─────────┘    └──────────┘
```

### Clean Architecture Layers

| Layer | Path | Responsibility |
|-------|------|----------------|
| **Domain** | `src/domain/` | Types, ranking engine, fallback parser — zero dependencies |
| **Application** | `src/application/` | Search orchestration, port interfaces |
| **Infrastructure** | `src/infrastructure/` | OpenAI, Prisma, logging implementations |
| **Presentation** | `src/presentation/` | React components, hooks |

## Tech Stack

| Category | Technology |
|----------|-----------|
| Frontend | Next.js 15, TypeScript, Tailwind CSS, shadcn/ui |
| Backend | Next.js API Routes |
| Database | PostgreSQL + Prisma ORM (Docker volume) |
| AI | OpenAI GPT-4o-mini |
| Testing | Vitest + coverage-v8 |
| Deployment | Vercel |

## AI Usage

### Step 1: Requirement Parsing
- **Input:** Natural language query
- **Model:** GPT-4o-mini with JSON mode
- **Output:** Structured `ParsedRequirements` (budget, body type, transmission, fuel, priorities)
- **Fallback:** Regex-based parser extracts lakh amounts, body types, transmission keywords

### Step 2: Ranking (Deterministic — No AI)
- Weighted scoring across 7 dimensions (budget 30%, safety 25%, mileage 20%, etc.)
- Returns top 5 cars with score breakdowns

### Step 3: Explanation Generation
- **Input:** Car details + user requirements + pros/cons
- **Output:** 2-3 sentence personalized explanation
- **Fallback:** Template-based explanation if OpenAI unavailable

## Scoring Engine

| Dimension | Weight |
|-----------|--------|
| Budget Fit | 30% |
| Safety Rating | 25% |
| Mileage | 20% |
| Review Score | 10% |
| Transmission Match | 10% |
| Fuel Match | 5% |
| Body Type Match | 10% |

All sub-scores normalized 0–100. Final score is weighted sum, capped at 100.

## Tradeoffs

| Decision | Rationale |
|----------|-----------|
| PostgreSQL in Docker | Persistent named volume; survives compose down/up |
| Regex fallback parser | System works without OpenAI key — critical for evaluators |
| Template explanations | Graceful degradation; no blank cards on API failure |
| 40 seeded cars | Realistic dataset without seed script complexity |
| Single page app | Fastest path to polished UX within 2-3 hour budget |
| No auth | Out of scope for MVP; search history stored in Postgres |

## Future Improvements

- **Comparison View** — Side-by-side spec comparison of top picks
- **Why Not Recommended** — Show near-misses with gap analysis
- **Budget Flexibility Slider** — Interactive "what if I spend ₹80K more?"
- **User Accounts** — Persist history across devices
- **Real CarDekho API** — Replace seed data with live inventory
- **Streaming Responses** — SSE for progressive card rendering
- **Multi-language** — Hindi/Hinglish query support

## Quick Start — Single Command

**Requirements:** [Docker Desktop](https://docs.docker.com/get-docker/) (Windows / Mac / Linux)

```bash
# Windows (PowerShell)
.\scripts\start.ps1

# macOS / Linux
chmod +x scripts/start.sh && ./scripts/start.sh

# Any system with Docker + pnpm
pnpm start:all
```

Open [http://localhost:3000](http://localhost:3000) when containers are ready.

Run the full test suite locally:

```bash
pnpm check    # TypeScript + tests + lint + production build
```

## Docker (Recommended — one command)

Runs the app **and** PostgreSQL with a **persistent named volume**. Data survives `docker compose down`; it is only removed if you run `docker compose down -v`.

```bash
cd car-advisor

# Optional: add your OpenAI key
cp .env.example .env

# Build and start everything (app + database)
docker compose up --build
```

Open [http://localhost:3000](http://localhost:3000)

**Useful commands:**

```bash
docker compose down          # Stop containers (data kept in volume)
docker compose up --build    # Start again — search history & cars preserved
docker compose down -v       # Stop AND delete database volume (fresh start)
docker compose logs -f app   # Follow app logs
```

Or via pnpm:

```bash
pnpm docker:up
```

## Local Setup (without Docker)

### Prerequisites
- Node.js 18+
- pnpm (`corepack enable && corepack prepare pnpm@9.15.4 --activate`)

### Steps

```bash
cd car-advisor
pnpm install

# Configure environment
cp .env.example .env
# Set DATABASE_URL and optionally OPENAI_API_KEY

# Start Postgres (if using Docker for DB only)
docker compose up db -d

# Setup database
pnpm exec prisma db push
pnpm db:seed

# Run development server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000)

### Running Tests

```bash
pnpm test              # Run all tests
pnpm test:coverage     # Run with coverage report (target: 70%+)
```

## Deployment (Vercel)

The app is ready to deploy on [Vercel](https://vercel.com) with a hosted PostgreSQL database (recommended: [Neon](https://neon.tech) free tier).

### 1. Create a PostgreSQL database (Neon)

1. Sign up at [neon.tech](https://neon.tech) and create a project
2. Copy both connection strings from the Neon dashboard:
   - **Pooled** → `DATABASE_URL` (for serverless app runtime)
   - **Direct** → `DIRECT_URL` (for Prisma schema push during build)

### 2. Deploy on Vercel

1. Push this repo to GitHub (already done if you cloned from `Therealayus/car-advisor`)
2. Go to [vercel.com/new](https://vercel.com/new) → **Import** your GitHub repo
3. Vercel auto-detects Next.js + pnpm from `vercel.json`
4. Add **Environment Variables** (Production, Preview, Development):

| Variable | Required | Example |
|----------|----------|---------|
| `DATABASE_URL` | Yes | `postgresql://...@ep-xxx-pooler.neon.tech/neondb?sslmode=require` |
| `DIRECT_URL` | Yes | `postgresql://...@ep-xxx.neon.tech/neondb?sslmode=require` |
| `OPENAI_API_KEY` | No | `sk-...` (fallback parser works without it) |
| `OPENAI_MODEL` | No | `gpt-4o-mini` |

5. Click **Deploy**

On each deploy, Vercel runs `vercel-build` which:
- Generates the Prisma client
- Pushes the schema to your Postgres (`db push`)
- Seeds/upserts 64 car variants
- Builds the Next.js app

### 3. Verify deployment

After deploy, open your Vercel URL and try:
- `SUV under 15 lakh` — general recommendations
- `Creta` — full variant comparison table
- `creta vs seltos` — multi-model comparison

### CLI deploy (optional)

```bash
pnpm dlx vercel login
pnpm dlx vercel link
pnpm dlx vercel env add DATABASE_URL
pnpm dlx vercel env add DIRECT_URL
pnpm dlx vercel env add OPENAI_API_KEY
pnpm dlx vercel --prod
```

### Notes

- **Docker locally, Vercel in production** — same codebase; Docker uses a local Postgres volume, Vercel uses Neon/hosted Postgres
- **Connection pooling** — `DATABASE_URL` should use Neon's pooled URL on Vercel; `DIRECT_URL` uses the direct URL for migrations
- **Search history** on Vercel is stored in your hosted Postgres (persists across deploys)

## Project Structure

```
car-advisor/
├── prisma/
│   ├── schema.prisma      # Car + SearchHistory models
│   └── seed.ts            # 40 Indian cars seed data
├── src/
│   ├── domain/            # Business logic (pure functions)
│   │   ├── types/
│   │   └── services/      # Ranking engine, fallback parser
│   ├── application/       # Use cases & port interfaces
│   │   ├── ports/
│   │   └── services/      # SearchService orchestrator
│   ├── infrastructure/    # External adapters
│   │   ├── ai/            # OpenAI parser & explainer
│   │   ├── database/      # Prisma repositories
│   │   └── logging/       # Structured logger
│   ├── presentation/      # UI components & hooks
│   │   ├── components/
│   │   └── hooks/
│   ├── app/               # Next.js routes & pages
│   └── lib/               # Shared utilities
├── tests/
│   ├── unit/              # Parser, ranking, explainer tests
│   └── integration/       # SearchService tests
└── README.md
```

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | Postgres connection string (pooled URL on Vercel/Neon) |
| `DIRECT_URL` | Yes | Direct Postgres URL for Prisma migrations (same as DATABASE_URL for Docker/local) |
| `OPENAI_API_KEY` | No | OpenAI API key (fallback parser works without) |
| `OPENAI_MODEL` | No | Model override (default: `gpt-4o-mini`) |

## License

MIT — Built as a take-home assignment demonstration.
