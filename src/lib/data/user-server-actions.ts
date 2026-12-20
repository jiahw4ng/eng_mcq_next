"use server";

import type { UpdateFilter } from "mongodb";
import { POINTS_PER_CORRECT_ANSWER } from "@/constants/quiz";
import type {
   ActionResult,
   Collections,
   MockTestUserDat,
   UserAuthDocument,
   UserProfileDocument,
} from "@/definitions";
import { requireOwnSession } from "../auth/guards";
import { isActionError } from "../utils/actionResult";
import { UserAuthDataSchema, UserProfileDataSchema } from "../zod/user-data-schemas";
import { getQuestionCollection, getUserCollections, WITHOUT_ID } from "./mongo/collections";
import { parseDocument, runAction } from "./runAction";

const USER_NOT_FOUND_MESSAGE = "User data not found";

export async function fetchUserAuth(email: string): Promise<ActionResult<UserAuthDocument>> {
   return runAction({ failureMessage: `Unable to fetch user ${email}` }, async () => {
      await requireOwnSession(email);

      const { userAuths } = await getUserCollections();
      const userAuth = await userAuths.findOne({ email }, WITHOUT_ID);
      if (!userAuth) throw new Error(USER_NOT_FOUND_MESSAGE);

      return parseDocument(UserAuthDataSchema, userAuth);
   });
}

export async function fetchUserProfile(email: string): Promise<ActionResult<UserProfileDocument>> {
   return runAction({ failureMessage: `Unable to fetch user ${email}` }, async () => {
      await requireOwnSession(email);

      const { userProfiles } = await getUserCollections();
      const userProfile = await userProfiles.findOne({ email }, WITHOUT_ID);
      if (!userProfile) throw new Error(USER_NOT_FOUND_MESSAGE);

      return parseDocument(UserProfileDataSchema, userProfile);
   });
}

export async function saveUserQuestionAttempt({ email, collection, qnNum, isCorrect, isRandomSet }: {
   email: string
   collection: Collections
   qnNum: number
   isCorrect: boolean
   isRandomSet: boolean
}): Promise<ActionResult> {
   const result = await updateUserProfile(email, "question", {
      $inc: {
         [`qnData.${collection}.numQnsAttempted`]: 1,
         score: isCorrect ? POINTS_PER_CORRECT_ANSWER : 0,
      },
      $addToSet: {
         ...(!isCorrect && { [`qnData.${collection}.wrongQnNums`]: qnNum }),
         ...(isRandomSet && { [`qnData.${collection}.randomDoneQnNums`]: qnNum }),
      },
   });

   if (isRandomSet && !isActionError(result)) await restartRandomRoundIfComplete(email, collection);

   return result;
}

// lets random sets pick from every question again, once the user has done all of them.
// failing to do so is only logged, since the attempt itself was saved.
async function restartRandomRoundIfComplete(email: string, collection: Collections) {
   const options = { failureMessage: `Unable to restart random ${collection} questions for ${email}` };

   await runAction(options, async () => {
      const questions = await getQuestionCollection(collection);
      const totalNumQns = await questions.countDocuments();

      const doneQnNumsField = `qnData.${collection}.randomDoneQnNums`;
      const hasDoneEveryQn = { [`${doneQnNumsField}.${totalNumQns - 1}`]: { $exists: true } };

      const { userProfiles } = await getUserCollections();
      await userProfiles.updateOne({ email, ...hasDoneEveryQn }, { $set: { [doneQnNumsField]: [] } });
   });
}

export async function saveUserClozeAttempt({ email, clozeNum, correctBlankIdxs }: {
   email: string
   clozeNum: number
   correctBlankIdxs: number[]
}): Promise<ActionResult> {
   return updateUserProfile(email, "cloze", {
      $addToSet: { clozeData: { qnNum: clozeNum, correctAns: correctBlankIdxs } },
      $inc: { score: POINTS_PER_CORRECT_ANSWER * correctBlankIdxs.length },
   });
}

export async function resetUserClozeAttempt({ email, clozeNum }: {
   email: string
   clozeNum: number
}): Promise<ActionResult> {
   return updateUserProfile(email, "cloze", {
      $pull: { clozeData: { qnNum: clozeNum } },
   });
}

export async function saveUserMockTestAttempt({ email, attempt }: {
   email: string
   attempt: MockTestUserDat
}): Promise<ActionResult> {
   return updateUserProfile(email, "mock test", {
      $addToSet: { mockTestData: attempt },
      $inc: { score: POINTS_PER_CORRECT_ANSWER * attempt.score },
   });
}

export async function resetUserMockTestAttempt({ email, mockTestNumber }: {
   email: string
   mockTestNumber: number
}): Promise<ActionResult> {
   return updateUserProfile(email, "mock test", {
      $pull: { mockTestData: { mockTestNumber } },
   });
}

// TODO: disabled by the administrator. The previous implementation is in the git history.
export async function resetUserData(email: string): Promise<ActionResult> {
   return runAction({ failureMessage: `Unable to reset user data for ${email}` }, async () => {
      throw new Error("Sorry, this function has been disabled by the administrator.");
   });
}

async function updateUserProfile(
   email: string,
   dataName: string,
   update: UpdateFilter<UserProfileDocument>
): Promise<ActionResult> {
   const options = {
      failureMessage: `Unable to update user ${dataName} data for ${email}`,
      userMessagePrefix: `Could not update user ${dataName} data due to: `,
   };

   return runAction(options, async () => {
      await requireOwnSession(email);

      const { userProfiles } = await getUserCollections();
      const { matchedCount } = await userProfiles.updateOne({ email }, update);
      if (matchedCount === 0) throw new Error(`User profile for ${email} not found`);

      return { success: true };
   });
}
