"use client";

import Col from "react-bootstrap/Col";
import ProgressBar from "react-bootstrap/ProgressBar";
import { toPercent } from "@/lib/utils/numbers";
import { useQuestionContext } from "./QuestionProvider";

export default function QuestionProgressBar() {
   const {
      setInfo: { numQnsInSet },
      userInfo: { numAttempted, numCorrect },
   } = useQuestionContext();

   const numWrong = numAttempted - numCorrect;

   return (
      <Col className="mt-4" style={{ height: "50px" }}>
         <ProgressBar className="w-75 mx-auto">
            <ProgressBar variant="success" now={toPercent(numCorrect, numQnsInSet)} label={numCorrect}/>
            <ProgressBar variant="danger" now={toPercent(numWrong, numQnsInSet)} label={numWrong}/>
         </ProgressBar>
      </Col>
   );
}
