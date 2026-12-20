"use client";

import Button from "react-bootstrap/Button";
import { CLOZE_BLANK_STATUS } from "@/constants/quiz";
import type { ClozeBlankState } from "@/definitions";
import type { AnswerVariant } from "../common/AnswerInput";
import ClozePassage, { type ClozeBlankView } from "./ClozePassage";
import { useClozeContext } from "./ClozeProvider";

const VARIANT_BY_STATUS: Record<ClozeBlankState["status"], AnswerVariant> = {
   [CLOZE_BLANK_STATUS.notSubmitted]: "default",
   [CLOZE_BLANK_STATUS.correct]: "correct",
   [CLOZE_BLANK_STATUS.incorrect]: "incorrect",
};

export default function ClozeAttemptUI() {
   const {
      clozeParagraphs,
      clozeState,
      clozeTitle,
      isClozeSubmitted,
      handleBlankUpdate,
      handleResetAllBlanks,
   } = useClozeContext();

   const blanks = clozeState.map<ClozeBlankView>(({ blankIdx, answer, status, blankCorrectAns }) => ({
      qnIndex: blankIdx,
      answer,
      correctAnswers: blankCorrectAns,
      variant: VARIANT_BY_STATUS[status],
      // correct blanks are locked, so that only the rest are retried
      isDisabled: isClozeSubmitted || status === CLOZE_BLANK_STATUS.correct,
   }));

   return (
      <section style={{ fontSize: "17px" }}>
         <header className="fw-bold text-decoration-underline my-2">{clozeTitle}</header>

         <ClozePassage
            paragraphs={clozeParagraphs}
            blanks={blanks}
            isSubmitted={isClozeSubmitted}
            onAnswerChange={handleBlankUpdate}
         />

         {!isClozeSubmitted &&
            <div className="d-flex">
               <Button variant="outline-primary" className="mx-auto" onClick={handleResetAllBlanks}>
                  Reset Blanks
               </Button>
            </div>
         }
      </section>
   );
}
