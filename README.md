# Sunbird English

English MCQ, cloze and mock-test practice app built with [Next.js](https://nextjs.org) (App Router), Auth.js (next-auth v5), MongoDB and React Bootstrap.

## Requirements

- Node.js 24 (matches `engines` in package.json and the Vercel project setting)
- Yarn 4, via Corepack: `corepack enable`
- A `.env.local` with `MONGODB_URI`, `AUTH_SECRET`, `NEXT_PUBLIC_BASE_URL` and `NOREPLY_EMAIL_PASSWORD`

## Scripts

```bash
yarn install      # install dependencies
yarn dev          # start the dev server (Turbopack) on http://localhost:3000
yarn build        # production build
yarn start        # serve the production build
yarn lint         # ESLint (flat config, eslint.config.mjs)
yarn typecheck    # generate Next.js route types, then run tsc
```

`next build` no longer runs ESLint, so run `yarn lint` separately.

## Project layout

- `src/app`: routes (App Router)
- `src/components`: UI components, grouped by feature (`common` has the shared ones)
- `src/constants`: routes, scoring rules, colours, messages and other fixed values
- `src/definitions`: types
- `src/lib`: database access (MongoDB), email, zod schemas, auth helpers, and the question, cloze and mock test logic
- `src/proxy.ts`: route protection (formerly `middleware.ts`)
- `src/auth.ts`: Auth.js configuration (credentials provider, JWT sessions)
