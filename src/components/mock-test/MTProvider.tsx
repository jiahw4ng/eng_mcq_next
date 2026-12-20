"use client";

import { produce } from "immer";
import React, { useMemo, useState } from "react";
import { CLOZE_NUM_BLANKS, MOCK_TEST_ITEM_STATUS } from "@/constants/quiz";
import { RESULT_TOAST } from "@/constants/toast";
import type { Cloze, MTContextValue, QuestionsByCollection, UserProfileDocument } from "@/definitions";
import { parseClozePassage } from "@/lib/cloze/clozePassage";
import {
   createMockTestRecord,
   createMockTestState,
   gradeMockTest,
   isClozeBlankState,
   isQuestionState,
} from "@/lib/mock-test/mockTestState";
import { resetUserMockTestAttempt, saveUserMockTestAttempt } from "@/lib/mongodb/user-server-actions";
import { reloadPageAfterToast } from "@/lib/utils/reloadPage";
import { toastActionResult } from "@/lib/utils/toastActionResult";
import { createRequiredContext } from "../common/createRequiredContext";

const [MTContextProvider, useMockTestContext] = createRequiredContext<MTContextValue>("MockTest");

export { useMockTestContext };

export function MockTestProvider({ questions, cloze, user, mockTestNumber, children }: {
   questions: QuestionsByCollection;
   cloze: Cloze;
   user: UserProfileDocument;
   mockTestNumber: number;
   children: React.ReactNode;
}) {
   const { email } = user;

   const { paragraphs: clozeParagraphs, correctAnswers } = useMemo(
      () => parseClozePassage(cloze.passage),
      [cloze.passage]
   );

   if (correctAnswers.length !== CLOZE_NUM_BLANKS) {
      throw new Error(`Cloze should have ${CLOZE_NUM_BLANKS} blanks, instead got ${correctAnswers.length}`);
   }

   const previousAttempt = user.mockTestData.find(test => test.mockTestNumber === mockTestNumber);

   const [testStates, setTestStates] = useState(
      () => createMockTestState(questions, correctAnswers, previousAttempt)
   );
   const [isMTSubmitted, setIsMTSubmitted] = useState(!!previousAttempt);
   const [finalMTScore, setFinalMTScore] = useState(previousAttempt?.score ?? 0);

   // 1-indexed, so the question with a qnIndex of 5 is on page 6
   const [currUserPage, setCurrUserPage] = useState(1);

   const questionStates = testStates.filter(isQuestionState);
   const clozeBlankStates = testStates.filter(isClozeBlankState);

   // one page for each question, then the whole cloze on the last page
   const totalNumOfPages = questionStates.length + 1;

   // one mark for each question and cloze blank
   const maximumMTScore = testStates.length;

   const handleNextPgClick = () => setCurrUserPage(page => Math.min(page + 1, totalNumOfPages));
   const handlePrevPgClick = () => setCurrUserPage(page => Math.max(page - 1, 1));

   function handleAnswerChange(qnIndex: number, answer: string) {
      setTestStates(produce(draft => {
         draft[qnIndex].answer = answer;
         draft[qnIndex].status = answer ? MOCK_TEST_ITEM_STATUS.done : MOCK_TEST_ITEM_STATUS.notDone;
      }));
   }

   function handleResetAllCloze() {
      setTestStates(produce(draft => {
         draft.filter(isClozeBlankState).forEach(blank => {
            blank.answer = "";
            blank.status = MOCK_TEST_ITEM_STATUS.notDone;
         });
      }));
   }

   function submitMockTest() {
      const gradedStates = gradeMockTest(testStates);
      const attempt = createMockTestRecord(mockTestNumber, gradedStates);

      setTestStates(gradedStates);
      setFinalMTScore(attempt.score);
      setIsMTSubmitted(true);

      toastActionResult(
         saveUserMockTestAttempt({ email, attempt }),
         `Mock test submitted successfully. You scored ${attempt.score} / ${maximumMTScore}`,
         RESULT_TOAST
      );
   }

   async function resetMockTest() {
      const isReset = await toastActionResult(
         resetUserMockTestAttempt({ email, mockTestNumber }),
         "Mock test reset successfully."
      );
      if (isReset) await reloadPageAfterToast();
   }

   return (
      <MTContextProvider
         value={{
            questionStates,
            clozeBlankStates,
            maximumMTScore,
            clozeParagraphs,
            totalNumOfPages,
            currUserPage,
            handleNextPgClick,
            handlePrevPgClick,
            handlePaginationClick: setCurrUserPage,
            isMTSubmitted,
            finalMTScore,
            submitMockTest,
            handleAnswerChange,
            handleResetAllCloze,
            resetMockTest,
         }}
      >
         {children}
      </MTContextProvider>
   );
}
