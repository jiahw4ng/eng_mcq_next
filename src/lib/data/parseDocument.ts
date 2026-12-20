import type { z } from "zod";

export function parseDocument<T>(schema: z.ZodType<T>, document: unknown): T {
   const result = schema.safeParse(document);
   if (!result.success) throw new Error(`Type validation failed: ${result.error}`);

   return result.data;
}
