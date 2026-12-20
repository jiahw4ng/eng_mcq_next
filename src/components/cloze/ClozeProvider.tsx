"use client";

import { produce } from "immer";
import React, { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
   CLOZE_BLANK_STATUS,
   CLOZE_MAX_TRIES,
   CLOZE_NUM_BLANKS,
   CLOZE_PASS_MARK,
} from "@/constants/quiz";
import { RESULT_TOAST } from "@/constants/toast";
import type { Cloze, ClozeBlankState, ClozeContextVal, UserProfileDocument } from "@/definitions";
import { parseClozePassage } from "@/lib/cloze/clozePassage";
import { createClozeState, getCorrectBlankIdxs, gradeCloze } from "@/lib/cloze/clozeState";
import { resetUserClozeAttempt, saveUserClozeAttempt } from "@/lib/mongodb/user-server-actions";
import { reloadPage, reloadPageAfterToast } from "@/lib/utils/reloadPage";
import { toastActionResult } from "@/lib/utils/toastActionResult";
import { createRequiredContext } from "../common/createRequiredContext";

const PASS_REQUIREMENT = `Get ${CLOZE_PASS_MARK} or more blanks correct.`;

const [ClozeContextProvider, useClozeContext] = createRequiredContext<ClozeContextVal>("Cloze");

export { useClozeContext };

export function ClozeProvider({ user, cloze, isDemo, children }: {
   user: UserProfileDocument;
   cloze: Cloze;
   isDemo: boolean;
   children: React.ReactNode;
}) {
   const { email } = user;
   const { qnNum: clozeNum, title: clozeTitle, passage } = cloze;

   const { paragraphs: clozeParagraphs, correctAnswers } = useMemo(
      () => parseClozePassage(passage),
      [passage]
   );

   // there is never a previous attempt for the demo, since the user is empty
   const previousAttempt = user.clozeData.find(attempt => attempt.qnNum === clozeNum);
   const isFirstAttempt = !previousAttempt;

   const [clozeState, setClozeState] = useState(() => createClozeState(correctAnswers, previousAttempt));
   const [isClozeSubmitted, setIsClozeSubmitted] = useState(!isFirstAttempt);
   const [triesLeft, setTriesLeft] = useState(CLOZE_MAX_TRIES);

   const score = getCorrectBlankIdxs(clozeState).length;

   useEffect(() => {
      if (isFirstAttempt) toast(`${PASS_REQUIREMENT} You have ${CLOZE_MAX_TRIES} tries.`);
   }, [isFirstAttempt]);

   function handleBlankUpdate(blankIdx: number, answer: string) {
      setClozeState(produce(draft => {
         draft[blankIdx].answer = answer;
      }));
   }

   function handleResetAllBlanks() {
      setClozeState(produce(draft => {
         draft.forEach(blank => {
            blank.answer = "";
            blank.status = CLOZE_BLANK_STATUS.notSubmitted;
         });
      }));
   }

   function submitCloze() {
      const gradedState = gradeCloze(clozeState);
      const numCorrect = getCorrectBlankIdxs(gradedState).length;
      const newTriesLeft = triesLeft - 1;

      setClozeState(gradedState);

      if (numCorrect < CLOZE_PASS_MARK && newTriesLeft > 0) {
         setTriesLeft(newTriesLeft);
         toast.error(
            `Sorry, you did not pass. ${PASS_REQUIREMENT} You have ${newTriesLeft} tries left.`,
            RESULT_TOAST
         );
         return;
      }

      setIsClozeSubmitted(true);
      saveAttempt(gradedState);
   }

   function saveAttempt(gradedState: ClozeBlankState[]) {
      const correctBlankIdxs = getCorrectBlankIdxs(gradedState);
      const scoreMessage = `You scored ${correctBlankIdxs.length} / ${CLOZE_NUM_BLANKS}.`;

      if (isDemo) {
         toast.success(`Cloze passage submitted. ${scoreMessage}`, RESULT_TOAST);
         return;
      }

      toastActionResult(
         saveUserClozeAttempt({ email, clozeNum, correctBlankIdxs }),
         `Cloze ${clozeNum} was submitted. ${scoreMessage}`,
         RESULT_TOAST
      );
   }

   async function resetCloze() {
      if (isDemo) {
         reloadPage();
         return;
      }

      const isReset = await toastActionResult(
         resetUserClozeAttempt({ email, clozeNum }),
         `Cloze ${clozeNum} reset successfully.`
      );
      if (isReset) await reloadPageAfterToast();
   }

   return (
      <ClozeContextProvider
         value={{
            clozeState,
            clozeParagraphs,
            clozeTitle,
            score,
            triesLeft,
            isClozeSubmitted,
            handleBlankUpdate,
            handleResetAllBlanks,
            submitCloze,
            resetCloze,
         }}
      >
         {children}
      </ClozeContextProvider>
   );
}
