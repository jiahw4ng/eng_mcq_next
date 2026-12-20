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
      console.error(`${failureMessage}:`, ...describeError(error));

      const reason = error instanceof Error ? error.message : UNKNOWN_ERROR_MESSAGE;
      return { error: userMessagePrefix + reason };
   }
}

// the cause is for the server logs only: it can have details that users should not see
function describeError(error: unknown): unknown[] {
   if (!(error instanceof Error)) return [error];
   return error.cause ? [error.message, error.cause] : [error.message];
}
