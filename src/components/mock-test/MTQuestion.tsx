"use client";

import { CircleX } from "lucide-react";
import { useState } from "react";
import Button from "react-bootstrap/Button";
import Card from "react-bootstrap/Card";
import Col from "react-bootstrap/Col";
import { MOCK_TEST_ITEM_STATUS, QUESTION_KIND } from "@/constants/quiz";
import type { MTQuestionState } from "@/definitions";
import { splitAroundWord } from "@/lib/utils/splitAroundWord";
import InfoModal from "../common/InfoModal";
import QuestionExplanation from "../question/QuestionExplanation";
import MTOptions from "./MTOptions";
import { useMockTestContext } from "./MTProvider";
import MTSpellingAnswer from "./MTSpellingAnswer";

export default function MTQuestion() {
   const { questionStates, currUserPage, isMTSubmitted } = useMockTestContext();

   // undefined on the last page, which is for the cloze
   const question: MTQuestionState | undefined = questionStates[currUserPage - 1];
   if (!question) return null;

   const isSpelling = question.qnObj.kindOfQn === QUESTION_KIND.spelling;
   const isUnattempted = question.status === MOCK_TEST_ITEM_STATUS.incorrect && !question.answer;

   return (
      <>
         <Col lg={8} md={7}>
            <Card className="mb-3 shadow border-0">
               <Card.Body>
                  <strong>{`Q${question.qnIndex + 1}. `}</strong>
                  <QuestionSentence question={question}/>
               </Card.Body>
            </Card>
         </Col>

         <Col lg={4} md={5}>
            <Card className="shadow border-0">
               <Card.Body className="d-flex flex-column justify-content-left">
                  {isSpelling ? <MTSpellingAnswer question={question}/> : <MTOptions question={question}/>}
                  {isUnattempted && <DidNotAttempt/>}
               </Card.Body>
               {isMTSubmitted && <AnswerReview question={question}/>}
            </Card>
         </Col>
      </>
   );
}

function QuestionSentence({ question: { qnObj } }: { question: MTQuestionState }) {
   const { kindOfQn, sentence, wordToTest, def } = qnObj;

   if (kindOfQn === QUESTION_KIND.definition) return def;
   if (wordToTest === null) return sentence;

   const [before, after] = splitAroundWord(sentence, wordToTest);
   return <>{before}<strong>{wordToTest}</strong>{after}</>;
}

function DidNotAttempt() {
   return (
      <small className="text-danger fw-bold mx-auto d-flex align-items-center mt-2">
         <CircleX size={17} strokeWidth={3}/>&nbsp;Did not attempt
      </small>
   );
}

function AnswerReview({ question: { status, qnObj } }: { question: MTQuestionState }) {
   const [isExplanationShown, setIsExplanationShown] = useState(false);

   return (
      <>
         <Card.Footer className="d-flex align-items-center justify-content-evenly">
            {status === MOCK_TEST_ITEM_STATUS.incorrect &&
               <small className="text-success">Correct answer: <strong>{qnObj.correctAns}</strong></small>
            }
            <Button size="sm" variant="outline-info" onClick={() => setIsExplanationShown(true)}>
               Explanation
            </Button>
         </Card.Footer>

         <InfoModal
            title="Explanation"
            isShown={isExplanationShown}
            onHide={() => setIsExplanationShown(false)}
         >
            <QuestionExplanation question={qnObj}/>
         </InfoModal>
      </>
   );
}
