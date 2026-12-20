import type { Collections, QnCollectionUserDat, UserProfileDocument } from "@/definitions";
import { QUESTION_COLLECTIONS } from "./collections";

const EMPTY_QN_DATA = Object.fromEntries(
   QUESTION_COLLECTIONS.map(collection => [
      collection,
      { numQnsAttempted: 0, numWrongAttempts: 0, wrongQnNums: [], randomDoneQnNums: [] },
   ])
) as unknown as Record<Collections, QnCollectionUserDat>;

export const EMPTY_USER: UserProfileDocument = {
   email: "",
   qnData: EMPTY_QN_DATA,
   clozeData: [],
   mockTestData: [],
   score: 0,
   dateCreated: "",
};
