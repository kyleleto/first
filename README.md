# Staffing Fit Analyzer

Internal web app to analyze whether a target company is a good client fit, identify likely US jobs, infer likely hiring contacts, and generate outreach-ready summaries.

## Stack
- Next.js 14 App Router + TypeScript
- Route Handlers as backend API
- SQLite + Prisma
- Tailwind CSS
- Vitest for unit tests

## Features
- Basic username/password authentication (cookie-based)
- Analyze form for company input URLs and notes
- Structured analysis output with tabs:
  - Overview
  - Jobs
  - Contacts
  - Evidence
- Fit score (0-100) + decision (`Pass`, `Maybe`, `No`, `Unknown`)
- Jobs extraction and US/remote normalization
- Contact inference with confidence and reasoning
- Saved analyses list with re-run
- Export analysis as JSON or text
- Partial result labeling when sources unavailable

## Project Structure
- `app/` pages and API routes
- `components/` UI components
- `lib/analysis/` analysis modules (fit scoring, job extraction, location normalization, contact inference)
- `lib/types.ts` data contracts
- `prisma/` SQLite schema
- `tests/` unit tests

## Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Create environment file:
   ```bash
   cp .env.example .env
   ```
3. Create DB + Prisma client:
   ```bash
   npx prisma db push
   ```
4. Start app:
   ```bash
   npm run dev
   ```
5. Open `http://localhost:3000` and sign in with values from `.env`.

## Test
```bash
npm test
```

## Compliance Notes
- Uses only publicly accessible URLs provided by user input.
- No bypass of authentication, paywalls, or disallowed sources.
- Unavailable sources are captured as evidence and marked as partial.

