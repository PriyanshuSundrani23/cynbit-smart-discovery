# Cynbit Smart Project Discovery

## Assessment Deliverables

Technical assessment for the Full Stack Developer Intern role at Cynbit: *Improve Cynbit's Website*.

| Deliverable | Link |
| Live prototype | [cynbit-smart-discovery.onrender.com](https://cynbit-smart-discovery.onrender.com) |
| Source code | [GitHub repository](https://github.com/PriyanshuSundrani23/cynbit-smart-discovery) |
| Technical Report (PDF) | [View Report](./docs/Technical_Assessment_Report.pdf) |
| Technical Report (Word) | [Download Report](./docs/Technical_Assessment_Report.docx) |

The app is on Render's free tier, so the first load can take a little longer.

This is an unofficial prototype, not affiliated with Cynbit. Nothing you submit is sent to them.

**Disclaimer:** This is an unofficial assessment prototype. It is not affiliated with or operated by Cynbit. Sample inquiries are not transmitted to Cynbit.

> Unofficial assessment prototype. Not affiliated with or operated by Cynbit. Nothing is sent to Cynbit. Use fictional details only.

An incremental full-stack prototype for guiding non-technical business owners into structured project briefs.

## Repository Structure

```text
cynbit-smart-discovery/
├── client/          # React + Vite + Tailwind CSS frontend
├── server/          # Express.js backend (ES modules)
├── shared/          # Shared constants and validation schemas
├── tests/           # Vitest + Supertest automated tests
├── docs/            # Audit and PRD documentation
├── .env.example     # Example environment variables
├── .gitignore
└── package.json     # Root npm workspace configuration
```

## Prerequisites

- Node.js `>= 22.0.0`
- npm `>= 10`

## Local Setup

1. Install all workspace dependencies from the repository root:

   ```bash
   npm install
   ```

2. Create a local `.env` file from the example:

   ```bash
   cp .env.example .env
   ```

   On Windows PowerShell:

   ```powershell
   Copy-Item .env.example .env
   ```

3. Set `DATABASE_URL` in `.env` to your PostgreSQL (Neon) connection string with SSL required, then apply database migrations:

   ```bash
   npm run db:migrate
   ```

## Available Commands

Run all commands from the repository root:

- **Development (frontend + backend):**

  ```bash
  npm run dev
  ```

  - Frontend runs on `http://localhost:5173` (proxies `/api` to `http://localhost:3001`)
  - Backend runs on `http://localhost:3001`

- **Run automated tests:**

  ```bash
  npm test
  ```

- **Build frontend for production:**

  ```bash
  npm run build
  ```

- **Start production server (serves API + built React app):**

  ```bash
  npm start
  ```

## Database Commands (Drizzle ORM)

- **Generate a migration from `server/db/schema.js`:**

  ```bash
  npm run db:generate
  ```

- **Apply pending migrations to PostgreSQL:**

  ```bash
  npm run db:migrate
  ```

- **Open Drizzle Studio to inspect tables:**

  ```bash
  npm run db:studio
  ```

## API Endpoints

- `GET /api/health` — Returns `200 OK` with `{ "status": "ok" }`
- `POST /api/recommendations` — Validates `{ answers }` and returns `{ rulesVersion, recommendation, solutionPreview, brief }` using deterministic rules and predefined templates (no generative AI; nothing stored).
- `POST /api/inquiries` — Validates `{ submissionId, answers, brief, contact, consent, website }`, recalculates the recommendation server-side, and stores the sample inquiry idempotently in PostgreSQL (`201` or `200`).
- Unknown `/api/*` routes — Return `404 Not Found` with JSON `{ "error": { "code": "NOT_FOUND", "message": "API endpoint not found." } }`
