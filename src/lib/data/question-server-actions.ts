"use server";

import type { ActionResult, Collections, Question } from "@/definitions";
import { requireSession } from "../auth/guards";
import { isDemoCollection } from "../questions/questionSets";
import { getDataStore } from "./index";
import { runAction } from "./runAction";

export async function fetchQuestions(
   collection: Collections,
   qnNums: number[]
): Promise<ActionResult<Question[]>> {
   const options = {
      failureMessage: "Unable to fetch MCQ question(s) from database",
      userMessagePrefix: "Could not fetch MCQ question(s) from database due to: ",
   };

   return runAction(options, async () => {
      if (!isDemoCollection(collection)) await requireSession();

      const store = await getDataStore();
      return store.findQuestions(collection, qnNums);
   });
}

export async function fetchNumQuestions(collection: Collections): Promise<ActionResult<number>> {
   const options = { failureMessage: "Unable to fetch number of questions from database" };

   return runAction(options, async () => {
      const store = await getDataStore();
      return store.countQuestions(collection);
   });
}
