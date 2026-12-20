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
import { UserAuthDataSchema, UserProfileDataSchema } from "../zod/user-data-schemas";
import { getUserCollections, WITHOUT_ID } from "./collections";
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

export async function updateUserQuestionsData({ email, collection, wrongQnNum }: {
   email: string
   collection: Collections
   // null if the question was answered correctly
   wrongQnNum: number | null
}): Promise<ActionResult> {
   const isCorrect = wrongQnNum === null;

   return updateUserProfile(email, "question", {
      $inc: {
         [`qnData.${collection}.numQnsAttempted`]: 1,
         score: isCorrect ? POINTS_PER_CORRECT_ANSWER : 0,
      },
      $addToSet: isCorrect ? {} : { [`qnData.${collection}.wrongQnNums`]: wrongQnNum },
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

// used by components that are yet to be refactored
export async function fetchUser(email: string, _type: "profile") {
   return fetchUserProfile(email);
}

export async function updateUserClozeData({ email, clozeNum, correctAnsArray }: {
   email: string
   clozeNum: number
   correctAnsArray: number[] | null
}): Promise<ActionResult> {
   return correctAnsArray
      ? saveUserClozeAttempt({ email, clozeNum, correctBlankIdxs: correctAnsArray })
      : resetUserClozeAttempt({ email, clozeNum });
}

export async function updateUserMockTestData({ email, MTnum, newMTUserDat }: {
   email: string
   MTnum: number
   newMTUserDat: MockTestUserDat | null
}): Promise<ActionResult> {
   return newMTUserDat
      ? saveUserMockTestAttempt({ email, attempt: newMTUserDat })
      : resetUserMockTestAttempt({ email, mockTestNumber: MTnum });
}
