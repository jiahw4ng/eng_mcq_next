"use client";

import { RotateCcw } from "lucide-react";
import Button from "react-bootstrap/Button";
import Col from "react-bootstrap/Col";
import { CLOZE_NUM_BLANKS } from "@/constants/quiz";
import { isCorrectItem } from "@/lib/mock-test/mockTestState";
import ClozePassage, { type ClozeBlankView } from "../cloze/ClozePassage";
import { getAnswerVariant } from "./getAnswerVariant";
import { useMockTestContext } from "./MTProvider";

export default function MTCloze() {
   const {
      clozeParagraphs,
      clozeBlankStates,
      isMTSubmitted,
      handleAnswerChange,
      handleResetAllCloze,
      currUserPage,
      totalNumOfPages,
   } = useMockTestContext();

   const isClozePage = currUserPage === totalNumOfPages;
   if (!isClozePage) return null;

   const blanks = clozeBlankStates.map<ClozeBlankView>(blank => ({
      qnIndex: blank.qnIndex,
      answer: blank.answer,
      correctAnswers: blank.clozeBlankCorrectAns,
      variant: getAnswerVariant(blank),
      isDisabled: isMTSubmitted,
   }));

   return (
      <Col xs={12}>
         <section className="border-0 shadow rounded-4 p-3">
            <ClozePassage
               paragraphs={clozeParagraphs}
               blanks={blanks}
               isSubmitted={isMTSubmitted}
               onAnswerChange={handleAnswerChange}
            />
            <div className="d-flex justify-content-center flex-column">
               {isMTSubmitted
                  ? <small className="border border-3 rounded-4 p-2 mx-auto">
                        Cloze Score: {clozeBlankStates.filter(isCorrectItem).length} / {CLOZE_NUM_BLANKS}
                     </small>
                  : <Button onClick={handleResetAllCloze} className="d-flex align-items-center mx-auto">
                        <RotateCcw size={20}/>&nbsp;Reset Blanks
                     </Button>
               }
            </div>
         </section>
      </Col>
   );
}
