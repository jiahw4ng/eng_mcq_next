import type { ActionError, ActionResult } from "@/definitions";

export function isActionError<T>(result: ActionResult<T>): result is ActionError {
   return typeof result === "object" && result !== null && "error" in result;
}
