import type { z } from "zod";
import type { ActionResult } from "@/definitions";

const UNKNOWN_ERROR_MESSAGE = "Unexpected error occurred";

type RunActionOptions = {
   // logged on the server, before the error message
   failureMessage: string;
   // shown to the user, before the error message
   userMessagePrefix?: string;
};

// runs the happy path of a server action, and turns anything it throws into an ActionError
export async function runAction<T>(
   { failureMessage, userMessagePrefix = "" }: RunActionOptions,
   action: () => Promise<T>
): Promise<ActionResult<T>> {
   try {
      return await action();
   } catch (error) {
      console.error(`${failureMessage}:`, error instanceof Error ? error.message : error);

      const reason = error instanceof Error ? error.message : UNKNOWN_ERROR_MESSAGE;
      return { error: userMessagePrefix + reason };
   }
}

export function parseDocument<T>(schema: z.ZodType<T>, document: unknown): T {
   const result = schema.safeParse(document);
   if (!result.success) throw new Error(`Type validation failed: ${result.error}`);

   return result.data;
}
