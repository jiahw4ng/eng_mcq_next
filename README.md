# Sunbird English

English MCQ, cloze and mock-test practice app built with [Next.js](https://nextjs.org) (App Router), Auth.js (next-auth v5), MongoDB (moving to Postgres on Neon, see `docs/postgres-migration.md`) and React Bootstrap.

## Requirements

- Node.js 24 (matches `engines` in package.json and the Vercel project setting)
- Yarn 4, via Corepack: `corepack enable`
- A `.env.local` with `MONGODB_URI`, `AUTH_SECRET`, `NEXT_PUBLIC_BASE_URL` and `NOREPLY_EMAIL_PASSWORD`
- To use Postgres: `DATABASE_URL`, and `DATA_BACKEND=postgres` (the default is `mongo`)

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
yarn db:import    # copy MongoDB to Postgres (--replace deletes what is in Postgres first)
yarn db:compare   # report any difference between MongoDB and Postgres
```

The `db` scripts read `.env.local`, but variables that are already set take priority.

`next build` no longer runs ESLint, so run `yarn lint` separately.

## Project layout

- `src/app`: routes (App Router)
- `src/components`: UI components, grouped by feature (`common` has the shared ones)
- `src/constants`: routes, scoring rules, colours, messages and other fixed values
- `src/definitions`: types
- `src/lib`: email, zod schemas, auth helpers, and the question, cloze and mock test logic
- `src/lib/data`: server actions, and the database code behind one interface (`types.ts`), with a `mongo` and a `postgres` version
- `drizzle`: Postgres migrations, generated from `src/lib/data/postgres/schema.ts`
- `src/lib/data/migration`: the import from MongoDB, and its check
- `src/proxy.ts`: route protection (formerly `middleware.ts`)
- `src/auth.ts`: Auth.js configuration (credentials provider, JWT sessions)
