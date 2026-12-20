import type { DataStore } from "./types";

// imported only when used, so that the app only needs the URL of the database it uses
const LOAD_STORE: Record<string, () => Promise<DataStore>> = {
   mongo: async () => (await import("./mongo/store")).mongoStore,
};

const DEFAULT_BACKEND = "mongo";

export async function getDataStore(): Promise<DataStore> {
   const backend = process.env.DATA_BACKEND || DEFAULT_BACKEND;

   const loadStore = LOAD_STORE[backend];
   if (!loadStore) throw new Error(`Invalid environment variable: "DATA_BACKEND" is "${backend}"`);

   return loadStore();
}
