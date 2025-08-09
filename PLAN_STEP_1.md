## Step 1 Plan — Fetch from Convex and Initialize Project

### Objective
- Fetch queued tracks from Convex `library` and print a small sample, proving end‑to‑end connectivity and environment readiness.

### Inputs
- `.env` with `CONVEX_URL` and `CONVEX_DEPLOY_KEY` loaded via `dotenv`.
- Convex functions per `scraper-integration.md`:
  - `library:getQueuedForAnalysis({ limit })`
  - `library:markProcessing({ libraryId, analysisVersion })` (next step)

### Deliverables
- Node + TypeScript scaffold with scripts.
- Minimal Convex wrapper and a dev entrypoint that fetches queued items.
- Architecture diagram checked in as `ARCHITECTURE.md`.

### Tasks
- Project init:
  - Install deps: `convex`, `dotenv`, `yt-dlp-wrap`, `ffmpeg-static`, `execa`, `p-queue`, `p-limit`, `p-retry`.
  - Add TypeScript/TSX, `tsconfig.json`, and scripts (`dev`, `build`, `start`, `check`).
- Convex client wrapper:
  - `src/convexClient.ts`: expose `getQueuedForAnalysis(limit)`; keep retries.
  - Prepare `markProcessing(libraryId, analysisVersion)` for next step.
- Entrypoint:
  - `src/index.ts`: verify env + ffmpeg, call `getQueuedForAnalysis`, print `{_id, youtubeId, artist, title}`.
- Docs:
  - `ARCHITECTURE.md` with Mermaid flow.

### API usage
- Query: `library:getQueuedForAnalysis({ limit })` → `library[]`.
- Auth: read may be open; writes will require credential. When auth header format is provided, pass it for all calls.

### Acceptance criteria
- `npm run dev` logs:
  - ffmpeg version
  - Convex URL
  - Count of queued items, and up to N lines like: `- <youtubeId> — <artist> — <title>`
- No unhandled promise rejections.

### Next (Step 2)
- Implement claiming: call `markProcessing({ libraryId, analysisVersion })` before download.
- Add basic structured logging and error reporting.
