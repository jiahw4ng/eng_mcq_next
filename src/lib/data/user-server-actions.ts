"use server";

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
import { getDataStore } from "./index";
import { runAction } from "./runAction";
import type { DataStore } from "./types";

const USER_NOT_FOUND_MESSAGE = "User data not found";

export async function fetchUserAuth(email: string): Promise<ActionResult<UserAuthDocument>> {
   return runAction({ failureMessage: `Unable to fetch user ${email}` }, async () => {
      await requireOwnSession(email);

      const store = await getDataStore();
      const userAuth = await store.findUserAuth(email);
      if (!userAuth) throw new Error(USER_NOT_FOUND_MESSAGE);

      return userAuth;
   });
}

export async function fetchUserProfile(email: string): Promise<ActionResult<UserProfileDocument>> {
   return runAction({ failureMessage: `Unable to fetch user ${email}` }, async () => {
      await requireOwnSession(email);

      const store = await getDataStore();
      const userProfile = await store.findUserProfile(email);
      if (!userProfile) throw new Error(USER_NOT_FOUND_MESSAGE);

      return userProfile;
   });
}

export async function saveUserQuestionAttempt({ email, collection, qnNum, isCorrect, isRandomSet }: {
   email: string
   collection: Collections
   qnNum: number
   isCorrect: boolean
   isRandomSet: boolean
}): Promise<ActionResult> {
   const points = isCorrect ? POINTS_PER_CORRECT_ANSWER : 0;

   const result = await updateUserProgress(email, "question", store =>
      store.saveQuestionAttempt({ email, collection, qnNum, isCorrect, isRandomSet, points })
   );

   if (isRandomSet && !isActionError(result)) await restartRandomRoundIfComplete(email, collection);

   return result;
}

// failing to do so is only logged, since the attempt itself was saved
async function restartRandomRoundIfComplete(email: string, collection: Collections) {
   const options = { failureMessage: `Unable to restart random ${collection} questions for ${email}` };

   await runAction(options, async () => {
      const store = await getDataStore();
      await store.restartRandomRoundIfComplete(email, collection);
   });
}

export async function saveUserClozeAttempt({ email, clozeNum, correctBlankIdxs }: {
   email: string
   clozeNum: number
   correctBlankIdxs: number[]
}): Promise<ActionResult> {
   const points = POINTS_PER_CORRECT_ANSWER * correctBlankIdxs.length;

   return updateUserProgress(email, "cloze", store =>
      store.saveClozeAttempt({ email, clozeNum, correctBlankIdxs, points })
   );
}

export async function resetUserClozeAttempt({ email, clozeNum }: {
   email: string
   clozeNum: number
}): Promise<ActionResult> {
   return updateUserProgress(email, "cloze", store => store.deleteClozeAttempt(email, clozeNum));
}

export async function saveUserMockTestAttempt({ email, attempt }: {
   email: string
   attempt: MockTestUserDat
}): Promise<ActionResult> {
   const points = POINTS_PER_CORRECT_ANSWER * attempt.score;

   return updateUserProgress(email, "mock test", store =>
      store.saveMockTestAttempt({ email, attempt, points })
   );
}

export async function resetUserMockTestAttempt({ email, mockTestNumber }: {
   email: string
   mockTestNumber: number
}): Promise<ActionResult> {
   return updateUserProgress(email, "mock test", store =>
      store.deleteMockTestAttempt(email, mockTestNumber)
   );
}

// TODO: disabled by the administrator. The previous implementation is in the git history.
export async function resetUserData(email: string): Promise<ActionResult> {
   return runAction({ failureMessage: `Unable to reset user data for ${email}` }, async () => {
      throw new Error("Sorry, this function has been disabled by the administrator.");
   });
}

// update returns whether the user was found
async function updateUserProgress(
   email: string,
   dataName: string,
   update: (store: DataStore) => Promise<boolean>
): Promise<ActionResult> {
   const options = {
      failureMessage: `Unable to update user ${dataName} data for ${email}`,
      userMessagePrefix: `Could not update user ${dataName} data due to: `,
   };

   return runAction(options, async () => {
      await requireOwnSession(email);

      const isFound = await update(await getDataStore());
      if (!isFound) throw new Error(`User profile for ${email} not found`);

      return { success: true };
   });
}
