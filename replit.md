# Roast My GitHub

A web app where you type a GitHub username, it fetches their public repos, and Google Gemini generates a savage (but funny) personalized roast. Five roast styles: Default, Corporate, Pirate, Haiku, Shakespearean.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the server (serves both API and frontend)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- Health check: `GET /api/healthz` → `{"status":"ok"}`

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- Frontend: Vanilla HTML, CSS, JS (served as static files from Express)
- LLM: Google Gemini via `@google/genai`
- Rate limiting: `express-rate-limit` (5 req/min/IP on `/api/roast`)
- Build: esbuild (CJS bundle)

## Where things live

- **Frontend**: `artifacts/api-server/public/` — `index.html`, `style.css`, `app.js`
- **GitHub logic**: `artifacts/api-server/src/lib/github.ts`
- **Gemini LLM logic**: `artifacts/api-server/src/lib/gemini.ts`
- **Roast route**: `artifacts/api-server/src/routes/roast.ts`
- **API contract**: `lib/api-spec/openapi.yaml`

## Architecture decisions

- Static files are served directly by Express from `public/` — no separate web server or CDN needed for this use case.
- `@google/*` packages are externalized in esbuild (already in the externals list) so `@google/genai` loads at runtime without bundling issues.
- GitHub fetch strips forked repos and caps at 30 repos sorted by stars to keep the LLM prompt concise and focused.
- Custom error classes (`GitHubNotFoundError`, `GitHubRateLimitError`) in `github.ts` keep route handler logic clean and readable.

## Product

Users enter any public GitHub username, select a roast style, and receive a short AI-generated roast grounded in their actual repo data (languages, star counts, repo names, bio, account age). A Share button copies the roast to clipboard for posting.

## User preferences

- Vanilla HTML/CSS/JS frontend — no React, no build step for the frontend
- Lightweight dependencies — minimum viable npm footprint
- Phase-by-phase build workflow

## Gotchas

- `LLM_API_KEY` must be a Google Gemini API key (not OpenAI). Model: `gemini-2.0-flash`.
- Gemini free-tier has a daily request quota. If you get a 502 from the roast endpoint, the quota is exhausted — wait for midnight Pacific reset or enable billing in Google AI Studio.
- `GITHUB_TOKEN` is optional but strongly recommended to avoid hitting GitHub's 60 req/hr unauthenticated rate limit.
- The `public/` folder is not copied by esbuild — it lives at `artifacts/api-server/public/` and is referenced at runtime as `../public` relative to the `dist/` output. Do not move it.

## Required env / secrets

| Key | Required | Notes |
|-----|----------|-------|
| `LLM_API_KEY` | ✅ | Google Gemini API key |
| `GITHUB_TOKEN` | ❌ recommended | GitHub PAT, no scopes needed |

## Pointers

- See `README.md` for full setup instructions and the "What I would do with more time" section.
- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
