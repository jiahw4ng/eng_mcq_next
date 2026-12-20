"use client";

import { CircleArrowRight } from "lucide-react";
import { useState } from "react";
import Button from "react-bootstrap/Button";
import { EXPLANATION_SECONDS } from "@/constants/quiz";
import Countdown from "../common/Countdown";
import InfoModal from "../common/InfoModal";
import QuestionExplanation from "./QuestionExplanation";
import { useQuestionContext } from "./QuestionProvider";

// shows the explanation for a few seconds before moving on, so that students always see it
export default function NextQuestionButton() {
   const {
      qnObj,
      setInfo: { currQnNum, numQnsInSet },
      userInfo: { isCorrect },
      callbacks: { goToNextQn }
   } = useQuestionContext();

   const [isExplanationShown, setIsExplanationShown] = useState(false);

   const isLastQn = currQnNum === numQnsInSet;

   function moveOn() {
      setIsExplanationShown(false);
      goToNextQn();
   }

   return (
      <>
         <Button
            variant="primary"
            className="d-flex align-items-center justify-content-center px-4"
            disabled={isCorrect === null}
            onClick={() => setIsExplanationShown(true)}
         >
            <strong>Next&nbsp;</strong><CircleArrowRight size={22} strokeWidth={2}/>
         </Button>

         {qnObj && isExplanationShown &&
            <InfoModal
               title="Explanation"
               isShown
               footer={
                  <Countdown
                     seconds={EXPLANATION_SECONDS}
                     label={isLastQn ? "Results" : "Next question"}
                     onFinish={moveOn}
                  />
               }
            >
               <QuestionExplanation question={qnObj}/>
            </InfoModal>
         }
      </>
   );
}
