# Sunbird English

English MCQ, cloze and mock-test practice app built with [Next.js](https://nextjs.org) (App Router), Auth.js (next-auth v5), Postgres (on Neon, with Drizzle) and React Bootstrap.

## Requirements

- Node.js 24 (matches `engines` in package.json and the Vercel project setting)
- Yarn 4, via Corepack: `corepack enable`
- A `.env.local` with `DATABASE_URL`, `AUTH_SECRET`, `NEXT_PUBLIC_BASE_URL` and `NOREPLY_EMAIL_PASSWORD`

## Scripts

```bash
yarn install      # install dependencies
yarn dev          # start the dev server (Turbopack) on http://localhost:3000
yarn build        # production build
yarn start        # serve the production build
yarn lint         # ESLint (flat config, eslint.config.mjs)
yarn typecheck    # generate Next.js route types, then run tsc

yarn db:generate  # create a migration in drizzle/ after changing the Postgres schema
yarn db:migrate   # apply migrations to DATABASE_URL
```

`yarn db:migrate` reads `.env.local`, but a `DATABASE_URL` that is already set takes priority.

`next build` no longer runs ESLint, so run `yarn lint` separately.

## Project layout

- `src/app`: routes (App Router)
- `src/components`: UI components, grouped by feature (`common` has the shared ones)
- `src/constants`: routes, scoring rules, colours, messages and other fixed values
- `src/definitions`: types
- `src/lib`: email, zod schemas, auth helpers, and the question, cloze and mock test logic
- `src/lib/data`: server actions, and the database code (`postgres`)
- `drizzle`: Postgres migrations, generated from `src/lib/data/postgres/schema.ts`
- `src/proxy.ts`: route protection (formerly `middleware.ts`)
- `src/auth.ts`: Auth.js configuration (credentials provider, JWT sessions)
