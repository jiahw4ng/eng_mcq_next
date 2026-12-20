"use server";

import { z } from "zod";
import type { ActionResult, Collections, Question } from "@/definitions";
import { requireSession } from "../auth/guards";
import { isDemoCollection } from "../questions/questionSets";
import { QuestionSchema } from "../zod/qns-cloze-schemas";
import { getQuestionCollection, WITHOUT_ID } from "./mongo/collections";
import { parseDocument, runAction } from "./runAction";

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

      const questions = await getQuestionCollection(collection);
      const documents = await questions.find({ qnNum: { $in: qnNums } }, WITHOUT_ID).toArray();

      return parseDocument(z.array(QuestionSchema), documents);
   });
}

export async function fetchNumQuestions(collection: Collections): Promise<ActionResult<number>> {
   const options = { failureMessage: "Unable to fetch number of questions from database" };

   return runAction(options, async () => {
      const questions = await getQuestionCollection(collection);
      return questions.countDocuments();
   });
}
