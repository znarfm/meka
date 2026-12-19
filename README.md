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
