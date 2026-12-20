"use server";

import { DEMO_CLOZE_NUM } from "@/constants/quiz";
import type { ActionResult, Cloze } from "@/definitions";
import { requireSession } from "../auth/guards";
import { getDataStore } from "./index";
import { runAction } from "./runAction";

export async function fetchCloze(qnNum: number): Promise<ActionResult<Cloze>> {
   const options = { failureMessage: `Unable to fetch cloze Q${qnNum} from database` };

   return runAction(options, async () => {
      if (qnNum !== DEMO_CLOZE_NUM) await requireSession();

      const store = await getDataStore();
      const cloze = await store.findCloze(qnNum);
      if (!cloze) throw new Error(`Cannot find cloze Q${qnNum}`);

      return cloze;
   });
}

export async function fetchAllClozes(): Promise<ActionResult<Cloze[]>> {
   const options = { failureMessage: "Unable to fetch all cloze questions from database" };

   return runAction(options, async () => {
      await requireSession();

      const store = await getDataStore();
      return store.findAllClozes();
   });
}

export async function fetchNumClozes(): Promise<ActionResult<number>> {
   const options = { failureMessage: "Unable to fetch number of cloze questions from database" };

   return runAction(options, async () => {
      const store = await getDataStore();
      return store.countClozes();
   });
}
