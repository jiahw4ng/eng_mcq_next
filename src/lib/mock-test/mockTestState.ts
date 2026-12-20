import { MOCK_TEST_ITEM_STATUS, MOCK_TEST_ITEM_TYPE } from "@/constants/quiz";
import type {
   Collections,
   MockTestUserDat,
   MTClozeBlankState,
   MTQuestionState,
   MTState,
   Question,
   QuestionsByCollection,
} from "@/definitions";

export const isQuestionState = (item: MTState): item is MTQuestionState =>
   item.type === MOCK_TEST_ITEM_TYPE.question;

export const isClozeBlankState = (item: MTState): item is MTClozeBlankState =>
   item.type === MOCK_TEST_ITEM_TYPE.clozeBlank;

export const isCorrectItem = (item: MTState) => item.status === MOCK_TEST_ITEM_STATUS.correct;

const toGradedStatus = (isCorrect: boolean) =>
   isCorrect ? MOCK_TEST_ITEM_STATUS.correct : MOCK_TEST_ITEM_STATUS.incorrect;

// ===== initial state =====

export function createMockTestState(
   questions: QuestionsByCollection,
   clozeCorrectAnswers: string[][],
   previousAttempt: MockTestUserDat | undefined
): MTState[] {
   const questionStates = createQuestionStates(questions, previousAttempt);
   const clozeBlankStates = createClozeBlankStates(
      clozeCorrectAnswers,
      questionStates.length,
      previousAttempt
   );

   return [...questionStates, ...clozeBlankStates];
}

function createQuestionStates(
   questions: QuestionsByCollection,
   previousAttempt: MockTestUserDat | undefined
): MTQuestionState[] {
   return flattenQuestions(questions).map(({ collection, qnObj }, qnIndex) => ({
      qnIndex,
      type: MOCK_TEST_ITEM_TYPE.question,
      collection,
      qnObj,
      ...getPreviousQuestionAnswer(collection, qnObj, previousAttempt),
   }));
}

function flattenQuestions(questions: QuestionsByCollection) {
   const entries = Object.entries(questions) as [Collections, Question[]][];
   return entries.flatMap(([collection, qns]) => qns.map(qnObj => ({ collection, qnObj })));
}

function getPreviousQuestionAnswer(
   collection: Collections,
   { qnNum, correctAns }: Question,
   previousAttempt: MockTestUserDat | undefined
): Pick<MTState, "answer" | "status"> {
   if (!previousAttempt) return { answer: "", status: MOCK_TEST_ITEM_STATUS.notDone };

   // only wrong answers are recorded, so any other question was answered correctly
   const wrongAnswer = previousAttempt.wrongQuestions.find(
      wrongQn => wrongQn.qnNum === qnNum && wrongQn.col === collection
   );

   return wrongAnswer
      ? { answer: wrongAnswer.userWrongAns, status: MOCK_TEST_ITEM_STATUS.incorrect }
      : { answer: correctAns, status: MOCK_TEST_ITEM_STATUS.correct };
}

function createClozeBlankStates(
   clozeCorrectAnswers: string[][],
   firstQnIndex: number,
   previousAttempt: MockTestUserDat | undefined
): MTClozeBlankState[] {
   return clozeCorrectAnswers.map((clozeBlankCorrectAns, blankNum) => ({
      qnIndex: firstQnIndex + blankNum,
      type: MOCK_TEST_ITEM_TYPE.clozeBlank,
      clozeBlankCorrectAns,
      ...getPreviousBlankAnswer(blankNum, previousAttempt),
   }));
}

function getPreviousBlankAnswer(
   blankNum: number,
   previousAttempt: MockTestUserDat | undefined
): Pick<MTState, "answer" | "status"> {
   if (!previousAttempt) return { answer: "", status: MOCK_TEST_ITEM_STATUS.notDone };

   const previousBlank = previousAttempt.clozeData.find(blank => blank.blankNum === blankNum);
   if (!previousBlank) throw new Error(`No record of the previous answer to cloze blank ${blankNum}`);

   return { answer: previousBlank.ans, status: toGradedStatus(previousBlank.isCorrect) };
}

// ===== submission =====

export function gradeMockTest(testStates: MTState[]): MTState[] {
   return testStates.map(item => {
      const answer = item.answer.trim();
      return { ...item, answer, status: toGradedStatus(isCorrectAnswer(item, answer)) };
   });
}

function isCorrectAnswer(item: MTState, answer: string): boolean {
   return isQuestionState(item)
      ? item.qnObj.correctAns === answer
      : item.clozeBlankCorrectAns.includes(answer);
}

export function createMockTestRecord(
   mockTestNumber: number,
   gradedStates: MTState[]
): MockTestUserDat {
   return {
      mockTestNumber,
      score: gradedStates.filter(isCorrectItem).length,
      dateAttempted: new Date(),
      wrongQuestions: gradedStates
         .filter(isQuestionState)
         .filter(question => !isCorrectItem(question))
         .map(({ collection, qnObj, answer }) => ({
            col: collection,
            qnNum: qnObj.qnNum,
            userWrongAns: answer,
         })),
      clozeData: gradedStates
         .filter(isClozeBlankState)
         .map((blank, blankNum) => ({
            blankNum,
            ans: blank.answer,
            isCorrect: isCorrectItem(blank),
         })),
   };
}
