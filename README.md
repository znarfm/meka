# MEKA

Generate a cyberpunk persona badge from a name, hobbies, profession and chronotype.

Built with Next.js, the [CyberSpec](https://www.cyberspec.dev) component library and the Gemini API.

## Setup

Add `GEMINI_API_KEY` to `.env`, then run:

```sh
pnpm install
pnpm dev
```

Open http://localhost:3000.

### API Guardrails (Vercel)

Optional environment variables for `/api/generate-persona`:

- `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` — distributed rate limiting across Vercel serverless instances (falls back to in-memory locally)
- `GEMINI_RATE_LIMIT_PER_MIN` — per-IP requests/min (default `5`)
- `GEMINI_DAILY_LIMIT` — global UTC daily request cap (default `200`)
- `GEMINI_DISABLED` — set to `true` as an emergency kill-switch (`503`)
- `ALLOWED_ORIGINS` — comma-separated extra allowed origins (same-origin and Vercel deployment URLs are allowed automatically)

## Scripts

```sh
pnpm dev        # start the dev server
pnpm build      # production build
pnpm start      # serve the production build
pnpm lint       # oxlint
pnpm typecheck  # tsc --noEmit
```

## CyberSpec components

Components live in `components/ui` and are added from the `@cyberspec-ui` registry configured in `components.json`:

```sh
pnpm dlx shadcn@latest add @cyberspec-ui/<component>
```
