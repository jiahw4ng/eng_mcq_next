import type { QUESTION_COLLECTIONS } from "@/constants/collections";
import type { QUESTION_KIND } from "@/constants/quiz";
import type { ValueOf } from "../utilTypes";

export type Collections = (typeof QUESTION_COLLECTIONS)[number];

export type QuestionCategory = {
   // shown to users, eg. "GEP Vocab MCQ"
   displayName: string;
   // number of questions in each set
   setSize: number;
};

export type QuestionCategories = Record<Collections, QuestionCategory>;

export type QuestionKind = ValueOf<typeof QUESTION_KIND>;

export type Question = {
   kindOfQn: QuestionKind,
   qnNum: number,
   sentence: string,
   wordToTest: string | null,
   options: string[] | null,
   correctAns: string,
   rootWord: string | null,
   // a label shown with the explanation, eg. "phrasal verb"
   typeOfWordTested: string,
   def: string | null
};

export type QuestionsByCollection = Partial<Record<Collections, Question[]>>;

export type QuestionContextVal = {
   // the category of the question set
   collection: Collections,
   categories: QuestionCategories,
   // the question being shown, or null while it is being fetched
   qnObj: Question | null,

   setInfo: {
      numQnsInSet: number,
      // current question number (whether attempted or not)
      currQnNum: number,
      hasReachedEnd: boolean,
      // when the last question was completed, or null if the set is unfinished
      finishedAt: Date | null,
      isRedoWrongQns: boolean,
   },

   userInfo: {
      // the user's points in the database, or null if they have not been fetched
      userPoints: number | null,
      numCorrect: number,
      numAttempted: number,
      // whether the current question was answered correctly, or null if it has not been attempted
      isCorrect: boolean | null,
      wronglyAnswered: Question[],
   },

   callbacks: {
      handleAttempt: (isCorrect: boolean, question: Question) => void,
      goToNextQn: () => void,
      redoSet: () => void
   }
};
