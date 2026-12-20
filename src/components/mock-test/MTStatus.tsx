"use client";

import { useState } from "react";
import Button from "react-bootstrap/Button";
import ConfirmModal from "../common/ConfirmModal";
import FinalScore from "../common/FinalScore";
import { useMockTestContext } from "./MTProvider";

export default function MTStatus() {
   const { isMTSubmitted } = useMockTestContext();

   return (
      <div className="mt-3 d-flex flex-column">
         {isMTSubmitted ? <MockTestResult/> : <SubmitMockTestButton/>}
      </div>
   );
}

function MockTestResult() {
   const { finalMTScore, maximumMTScore, resetMockTest } = useMockTestContext();

   return (
      <>
         <FinalScore>Final Score: {finalMTScore} / {maximumMTScore}</FinalScore>
         <Button variant="warning" className="mx-auto" size="sm" onClick={resetMockTest}>
            Reset Mock Test
         </Button>
      </>
   );
}

function SubmitMockTestButton() {
   const { submitMockTest } = useMockTestContext();

   const [isConfirmShown, setIsConfirmShown] = useState(false);

   return (
      <>
         <Button
            variant="danger"
            size="lg"
            className="mx-auto px-5 fw-bold"
            onClick={() => setIsConfirmShown(true)}
         >
            Submit
         </Button>

         <ConfirmModal
            title="Submit Mock Test"
            confirmLabel="Submit"
            isShown={isConfirmShown}
            onConfirm={submitMockTest}
            onCancel={() => setIsConfirmShown(false)}
         >
            Are you sure you want to submit the mock test?
         </ConfirmModal>
      </>
   );
}
