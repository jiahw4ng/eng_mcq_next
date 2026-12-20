import { attachDatabasePool } from "@vercel/functions";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

const MAX_CONNECTIONS = 5;

function createPool(): Pool {
   if (!process.env.DATABASE_URL) {
      throw new Error('Invalid/Missing environment variable: "DATABASE_URL"');
   }

   const newPool = new Pool({ connectionString: process.env.DATABASE_URL, max: MAX_CONNECTIONS });

   // without a listener, the process crashes when the database closes an idle connection
   newPool.on("error", error => console.error("Idle Postgres connection closed:", error.message));

   // closes idle connections before Vercel suspends the function
   attachDatabasePool(newPool);

   return newPool;
}

// kept across module reloads in development, so that each reload does not open more connections
const globalWithPool = globalThis as typeof globalThis & { _postgresPool?: Pool };

export const pool = globalWithPool._postgresPool ?? createPool();
if (process.env.NODE_ENV === "development") globalWithPool._postgresPool = pool;

export const db = drizzle(pool, { schema });
