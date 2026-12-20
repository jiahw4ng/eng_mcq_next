import { SMART_REDO_NUM_QNS } from "@/constants/quiz";
import type { ActionResult, Collections } from "@/definitions";
import { requireOwnSession } from "../auth/guards";
import { store } from "./index";
import { runAction } from "./runAction";

export async function fetchSmartRedoQnNums(
   email: string,
   collection: Collections
): Promise<ActionResult<number[]>> {
   const options = { failureMessage: `Unable to fetch smart redo questions for ${email}` };

   return runAction(options, async () => {
      await requireOwnSession(email);

      return store.findQnNumsToRedo(email, collection, SMART_REDO_NUM_QNS);
   });
}
