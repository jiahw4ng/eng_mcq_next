import toast, { type ToastOptions } from "react-hot-toast";
import { UNEXPECTED_ERROR_MESSAGE } from "@/constants/messages";
import type { ActionResult } from "@/definitions";
import { isActionError } from "./actionResult";

// waits for a server action and tells the user how it went. Returns whether it succeeded.
export async function toastActionResult(
   action: Promise<ActionResult>,
   successMessage: string,
   successOptions?: ToastOptions
): Promise<boolean> {
   const result = await action.catch((): ActionResult => ({ error: UNEXPECTED_ERROR_MESSAGE }));

   if (isActionError(result)) {
      toast.error(result.error);
      return false;
   }

   toast.success(successMessage, successOptions);
   return true;
}
