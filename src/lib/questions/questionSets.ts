import difference from "lodash/difference";
import sampleSize from "lodash/sampleSize";
import shuffle from "lodash/shuffle";
import { DEMO_COLLECTION, PRACTICE_COLLECTIONS, QN_COL_DATA } from "@/constants/collections";
import { SPECIAL_SET } from "@/constants/quiz";
import type { Collections } from "@/definitions";
import { oneTo } from "../utils/numbers";

const DEMO_QNS_PER_COLLECTION = 5;

type QuestionSet = {
   title: string;
   qnNums: number[];
   nextSetNum: number | null;
};

// eg. 123 questions and a set size of 50 gives 3 sets (50, 50, 23)
export function getNumSets(totalNumQns: number, setSize: number): number {
   return Math.ceil(totalNumQns / setSize);
}

// eg. for 123 questions and a set size of 50, set 3 is from 101 to 123
export function getSetBounds(setNum: number, setSize: number, totalNumQns: number) {
   return {
      firstQnNum: (setNum - 1) * setSize + 1,
      lastQnNum: Math.min(setNum * setSize, totalNumQns),
   };
}

// the questions that a random set can have: those that are not done yet, or all of them if there are none
export function getRandomSetCandidates(totalNumQns: number, randomDoneQnNums: number[]): number[] {
   const allQnNums = oneTo(totalNumQns);
   const undoneQnNums = difference(allQnNums, randomDoneQnNums);

   return undoneQnNums.length > 0 ? undoneQnNums : allQnNums;
}

// returns null if there is no such set
export function getQuestionSet(
   collection: Collections,
   setParam: string,
   totalNumQns: number,
   randomDoneQnNums: number[]
): QuestionSet | null {
   const { setSize, categoryName } = QN_COL_DATA[collection];
   const allQnNums = oneTo(totalNumQns);

   if (setParam === SPECIAL_SET.random) {
      return {
         title: `${categoryName} - Random`,
         qnNums: sampleSize(getRandomSetCandidates(totalNumQns, randomDoneQnNums), setSize),
         nextSetNum: null,
      };
   }

   if (setParam === SPECIAL_SET.inOrder) {
      return { title: `${categoryName} - In Order`, qnNums: allQnNums, nextSetNum: null };
   }

   const setNum = parseInt(setParam, 10);
   const numSets = getNumSets(totalNumQns, setSize);
   const isExistingSet = setNum >= 1 && setNum <= numSets;
   if (!isExistingSet) return null;

   const { firstQnNum, lastQnNum } = getSetBounds(setNum, setSize, totalNumQns);

   return {
      title: `${categoryName} - Set ${setNum}`,
      qnNums: shuffle(allQnNums.slice(firstQnNum - 1, lastQnNum)),
      nextSetNum: setNum === numSets ? null : setNum + 1,
   };
}

// the demo has 5 questions from each practice collection, in order
export function getDemoQnCategoryName(qnNum: number): string {
   const collectionIdx = Math.floor((qnNum - 1) / DEMO_QNS_PER_COLLECTION);
   const collection = PRACTICE_COLLECTIONS[collectionIdx] ?? PRACTICE_COLLECTIONS[0];

   return QN_COL_DATA[collection].categoryName;
}

export const isDemoCollection = (collection: Collections) => collection === DEMO_COLLECTION;
