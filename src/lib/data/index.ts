import type { DataStore } from "./types";

// imported only when used, so that the app does not need the URL of the other database
const LOAD_STORE: Record<string, () => Promise<DataStore>> = {
   mongo: async () => (await import("./mongo/store")).mongoStore,
   postgres: async () => (await import("./postgres/store")).postgresStore,
};

const DEFAULT_BACKEND = "mongo";

export async function getDataStore(): Promise<DataStore> {
   const backend = process.env.DATA_BACKEND || DEFAULT_BACKEND;

   const loadStore = LOAD_STORE[backend];
   if (!loadStore) throw new Error(`Invalid environment variable: "DATA_BACKEND" is "${backend}"`);

   return loadStore();
}
