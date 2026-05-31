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
│Parser │   │ Logger  │    │ SQLite   │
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
| Database | SQLite + Prisma ORM |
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
| SQLite over Postgres | Zero-config local dev; sufficient for MVP demo |
| Regex fallback parser | System works without OpenAI key — critical for evaluators |
| Template explanations | Graceful degradation; no blank cards on API failure |
| 40 seeded cars | Realistic dataset without seed script complexity |
| Single page app | Fastest path to polished UX within 2-3 hour budget |
| No auth | Out of scope for MVP; search history is device-local via SQLite |

## Future Improvements

- **Comparison View** — Side-by-side spec comparison of top picks
- **Why Not Recommended** — Show near-misses with gap analysis
- **Budget Flexibility Slider** — Interactive "what if I spend ₹80K more?"
- **User Accounts** — Persist history across devices
- **Real CarDekho API** — Replace seed data with live inventory
- **Streaming Responses** — SSE for progressive card rendering
- **Multi-language** — Hindi/Hinglish query support

## Local Setup

### Prerequisites
- Node.js 18+
- npm

### Steps

```bash
# Clone and install
cd car-advisor
npm install

# Configure environment
cp .env.example .env
# Add your OPENAI_API_KEY to .env (optional — fallback works without it)

# Setup database
npx prisma db push
npm run db:seed

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Running Tests

```bash
npm test              # Run all tests
npm run test:coverage # Run with coverage report (target: 70%+)
```

## Deployment (Vercel)

1. Push to GitHub
2. Import project in [Vercel](https://vercel.com)
3. Set environment variables:
   - `DATABASE_URL` — use Vercel Postgres or Turso for production SQLite
   - `OPENAI_API_KEY` — your OpenAI key
4. Deploy

> **Note:** For production, migrate from SQLite to a hosted database (Vercel Postgres, PlanetScale, or Turso). Update `DATABASE_URL` accordingly.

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
| `DATABASE_URL` | Yes | SQLite connection string (`file:./dev.db`) |
| `OPENAI_API_KEY` | No | OpenAI API key (fallback parser works without) |
| `OPENAI_MODEL` | No | Model override (default: `gpt-4o-mini`) |

## License

MIT — Built as a take-home assignment demonstration.
