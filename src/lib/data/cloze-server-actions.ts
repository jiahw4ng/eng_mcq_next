"use server";

import { z } from "zod";
import { DEMO_CLOZE_NUM } from "@/constants/quiz";
import type { ActionResult, Cloze } from "@/definitions";
import { requireSession } from "../auth/guards";
import { ClozeSchema } from "../zod/qns-cloze-schemas";
import { getClozeCollection, WITHOUT_ID } from "./mongo/collections";
import { parseDocument, runAction } from "./runAction";

export async function fetchCloze(qnNum: number): Promise<ActionResult<Cloze>> {
   const options = { failureMessage: `Unable to fetch cloze Q${qnNum} from database` };

   return runAction(options, async () => {
      if (qnNum !== DEMO_CLOZE_NUM) await requireSession();

      const clozes = await getClozeCollection();
      const cloze = await clozes.findOne({ qnNum }, WITHOUT_ID);
      if (!cloze) throw new Error(`Cannot find cloze Q${qnNum}`);

      return parseDocument(ClozeSchema, cloze);
   });
}

export async function fetchAllClozes(): Promise<ActionResult<Cloze[]>> {
   const options = { failureMessage: "Unable to fetch all cloze questions from database" };

   return runAction(options, async () => {
      await requireSession();

      const clozes = await getClozeCollection();
      const documents = await clozes.find({}, WITHOUT_ID).toArray();

      return parseDocument(z.array(ClozeSchema), documents);
   });
}

export async function fetchNumClozes(): Promise<ActionResult<number>> {
   const options = { failureMessage: "Unable to fetch number of cloze questions from database" };

   return runAction(options, async () => {
      const clozes = await getClozeCollection();
      return clozes.countDocuments();
   });
}
