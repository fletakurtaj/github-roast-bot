# 🔥 Roast My GitHub

> "Enter a GitHub username. Receive devastating truths."

**Roast My GitHub** is a web app that fetches a developer's public GitHub profile and repositories, then uses Google Gemini to generate a short, funny, personalized roast. Because commit histories deserve consequences.

Choose from five roast styles — Default, Corporate, Pirate, Haiku, or Shakespearean — and share the verdict with one click.

---

## Getting Started

Because this project uses a **lightweight Express backend and zero frontend frameworks**, you can go from a fresh clone to a running app in under 5 minutes.

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- [pnpm](https://pnpm.io/) (`npm install -g pnpm`)
- A [Google Gemini API key](https://aistudio.google.com/app/apikey) (free tier works)
- A [GitHub Personal Access Token](https://github.com/settings/tokens) (optional, but prevents rate-limit errors — no scopes needed)

### 1. Clone the repo

```bash
git clone https://github.com/your-username/roast-my-github.git
cd roast-my-github
```

### 2. Install dependencies

```bash
pnpm install
```

### 3. Set up environment variables

Copy the example file and fill in your keys:

```bash
cp .env.example .env
```

Open `.env` and set:

```env
LLM_API_KEY=your_gemini_api_key_here
GITHUB_TOKEN=ghp_your_github_token_here   # optional
LLM_MODEL=gemini-2.0-flash
LLM_BASE_URL=https://generativelanguage.googleapis.com
```

> **On Replit:** add these as Secrets in the Secrets tab instead of using a `.env` file.

### 4. Run the server

```bash
pnpm --filter @workspace/api-server run dev
```

Open your browser at `http://localhost:8080` (or the Replit preview URL).

### 5. Roast someone

Type in any GitHub username, pick a style, and hit **Roast Me**. 🔥

---

## Project Structure

```
artifacts/
  api-server/
    public/           # Vanilla HTML, CSS, and JS frontend (zero dependencies)
      index.html
      style.css
      app.js
    src/
      lib/
        github.ts     # GitHub API fetching logic (profile + repos)
        gemini.ts     # Google Gemini prompt builder + LLM call
      routes/
        roast.ts      # POST /api/roast — validation, rate limiting, orchestration
        health.ts     # GET /api/healthz — health check
lib/
  api-spec/           # OpenAPI contract
.env.example          # Environment variable reference
```

---

## API Reference

### `POST /api/roast`

Fetches a GitHub profile and returns an AI-generated roast.

**Request body:**
```json
{
  "username": "torvalds",
  "style": "pirate"
}
```

| Field | Type | Required | Values |
|-------|------|----------|--------|
| `username` | string | ✅ | Any valid GitHub username |
| `style` | string | ❌ | `default`, `corporate`, `pirate`, `haiku`, `shakespearean` |

**Success response (`200`):**
```json
{
  "roast": "Arrr, ye built an operating system...",
  "username": "torvalds",
  "displayName": "Linus Torvalds",
  "repoCount": 12,
  "style": "pirate"
}
```

**Error responses:**

| Status | Meaning |
|--------|---------|
| `400` | Invalid or missing username |
| `404` | GitHub user not found |
| `429` | Rate limited (5 req/min per IP, or GitHub API limit) |
| `502` | Upstream error (GitHub or Gemini API failure) |

---

## What I Would Do With More Time

1. **OAuth login for private repo roasting** — Authenticate with GitHub via OAuth so users can opt in to roasting their private repos, commit messages, and PR descriptions too.

2. **Roast history with a database** — Persist generated roasts in PostgreSQL (Drizzle ORM is already wired up in this monorepo) so users can browse, link, and laugh at past victims.

3. **Downloadable roast image** — Generate a shareable PNG card (using `canvas` or a headless browser) styled like a GitHub profile card, with the roast text overlaid — perfect for Twitter/X.

4. **Roast leaderboard** — Track the most-roasted usernames and display a public hall of shame, ranked by roast count or community upvotes.

5. **Streaming responses** — Stream the Gemini output token-by-token to the frontend so the roast types itself out in real time, making the loading experience far more dramatic.

6. **More roast styles** — Therapist, Startup Pitch Deck, Yelp Review, Legal Complaint. The possibilities are endless and increasingly cursed.

---

## AI Prompts Used

This project was built incrementally using the following prompts in a Replit AI Agent session.

---

### Prompt 1 — Phase 1: Scaffolding & Backend Setup

> You are an expert Solution Architect. We are building "Roast My GitHub" for an internship task. A web page where someone types a GitHub username, we fetch their public repos, and generate a roast using an LLM API.
>
> I am on the Replit Free Plan with limited compute and daily AI credits. We must build this efficiently, lightweight, and step-by-step to avoid timeouts.
>
> TECH STACK (MANDATORY FOR FREE TIER):
> - Frontend: Vanilla HTML, CSS (use a simple modern system font), and vanilla JavaScript.
> - Backend: Node.js with Express.
> - No heavy frameworks (No React, No Next.js). Keep dependencies to the absolute minimum.
>
> REQUIREMENTS:
> Must:
> - Fetch public repos via GitHub API.
> - Generate the roast with an LLM (I will provide the API key).
> - Handle missing/private users gracefully.
> - Run instantly on Replit.
> Bonus:
> - A dropdown on the frontend for roast style (e.g., Corporate, Pirate, Haiku).
>
> THE "THOUGHTFUL TOUCH":
> - The UI needs a loading spinner during API calls.
> - Clean error messages on the screen if the user isn't found or the API fails.
>
> STRICT WORKFLOW (DO NOT WRITE THE WHOLE APP YET):
> To save tokens and ensure accuracy, we will work in 4 phases.
> For now, acknowledge these instructions, and then ONLY execute Phase 1.
> Do not move to Phase 2 until I say "Approved."
>
> PHASE 1: Scaffolding & Backend Setup
> - Initialize the Node.js project.
> - Create a basic Express server (`index.js`) with a simple health-check route.
> - Set up the environment variable structure for GitHub and LLM API keys.
>
> Please acknowledge and complete Phase 1 now.

---

### Prompt 2 — Phase 2: GitHub API + LLM Logic

> Approved. The secrets are added. Let's move to Phase 2: Write the GitHub API fetching logic and the LLM API connection. Note: For the LLM, I am using a Google Gemini API key.
>
> REQUIREMENTS FOR PHASE 2:
> 1. Create a backend route (POST /api/roast) that accepts a GitHub username and an optional "roast style".
> 2. GitHub Logic: Fetch the user's profile and their public repositories.
>    - CRITICAL "THOUGHTFUL TOUCH": Handle errors gracefully. If the user does not exist, return a clean 404 JSON response. If we hit the GitHub API rate limit, return a 429 JSON response.
> 3. LLM Logic: Pass the repo data (languages, stars, repo names) to Google Gemini using the `@google/genai` or standard SDK to generate a short, funny roast based on the chosen style.
> 4. Keep the code lightweight. Test the route internally to make sure the data flows properly.
>
> Please complete Phase 2 and pause for my approval before moving to Phase 3.

---

### Prompt 3 — Phase 3: The Frontend

> Approved. Great job handling the GitHub errors cleanly. Yes, please add that 5 requests/minute rate limit to protect the backend, and then move immediately into Phase 3: The Frontend.
>
> REQUIREMENTS FOR PHASE 3:
> 1. Create a clean, modern, single-page web interface using vanilla HTML, CSS, and JS (inside `public/` or wherever the static files live).
> 2. The UI must feature:
>    - A clear input field for the GitHub username.
>    - A dropdown selector to choose the roast style (Default, Corporate, Pirate, Haiku, Shakespearean).
>    - An elegant "Empty State" before a search is made.
> 3. CRITICAL "THOUGHTFUL TOUCH" REQUIREMENTS:
>    - When the user clicks "Roast Me", show a beautiful loading state (a spinner, progress bar, or funny loading text like "Analyzing commit sins..."). Disable the button so they can't double-click.
>    - If the backend returns a 404 (user not found) or any error, display a friendly, clear error message on the screen instead of crashing.
>    - If it succeeds, clear the loading state and display the roast in a highly readable, stylish typography container.
>
> Please build the frontend now and pause for my approval before moving to the final documentation phase.

---

### Prompt 4 — Phase 4: Share Button + Documentation

> Approved. The UI sounds fantastic. Yes, please quickly add the "Share this roast" button to the frontend. Once that is done, move immediately to Phase 4: Documentation.
>
> REQUIREMENTS FOR PHASE 4:
> Generate a comprehensive `README.md` in the root of the project. It MUST include:
> 1. A brief, fun description of what "Roast My GitHub" does.
> 2. Step-by-step instructions on how to run it from a fresh clone/fork (highlighting that because it uses vanilla HTML/JS and a lightweight Express backend, it takes under 5 minutes to run).
> 3. A "What I would do with more time" section (e.g., adding OAuth login to roast private repos, saving past roasts in a database, generating a downloadable image of the roast).
> 4. A dedicated section exactly titled "AI Prompts Used". You must copy and paste the 4 prompts I provided during this session into that section.
>
> Please complete Phase 4, finalize the repository, and pause.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Vanilla HTML, CSS, JavaScript |
| Backend | Node.js 24, Express 5 |
| LLM | Google Gemini (`@google/genai`) |
| GitHub data | GitHub REST API v3 |
| Rate limiting | `express-rate-limit` (5 req/min/IP) |
| Build | esbuild (TypeScript → CJS bundle) |
| Package manager | pnpm workspaces |

---

## License

MIT
