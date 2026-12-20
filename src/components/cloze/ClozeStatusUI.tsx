"use client";

import Button from "react-bootstrap/Button";
import { CLOZE_NUM_BLANKS } from "@/constants/quiz";
import FinalScore from "../common/FinalScore";
import { useClozeContext } from "./ClozeProvider";

export default function ClozeStatusUI() {
   const { isClozeSubmitted } = useClozeContext();

   return (
      <div className="d-flex justify-content-center flex-column mt-3">
         {isClozeSubmitted ? <ClozeResult/> : <SubmitClozeButton/>}
      </div>
   );
}

function ClozeResult() {
   const { score, resetCloze } = useClozeContext();

   return (
      <>
         <FinalScore>Your Score: {score} / {CLOZE_NUM_BLANKS}</FinalScore>
         <Button size="sm" variant="warning" className="mx-auto" onClick={resetCloze}>
            Reset Cloze
         </Button>
      </>
   );
}

function SubmitClozeButton() {
   const { triesLeft, submitCloze } = useClozeContext();

   return (
      <Button size="lg" variant="danger" className="px-5 fw-bold mx-auto" onClick={submitCloze}>
         Submit Cloze ({triesLeft} tries left)
      </Button>
   );
}
