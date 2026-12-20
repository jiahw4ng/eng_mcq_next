"use client";

import Col from "react-bootstrap/Col";
import Skeleton from "react-loading-skeleton";
import { QUESTION_KIND } from "@/constants/quiz";
import type { Question } from "@/definitions";
import OptionsAnswer from "./OptionsAnswer";
import { useQuestionContext } from "./QuestionProvider";
import SpellingAnswer from "./SpellingAnswer";

export default function QuestionRightUI() {
   const { qnObj } = useQuestionContext();

   return (
      <Col lg={4} md={5}>
         {qnObj ? <Answer question={qnObj}/> : <Skeleton height="75px"/>}
      </Col>
   );
}

function Answer({ question }: { question: Question }) {
   return question.kindOfQn === QUESTION_KIND.spelling
      ? <SpellingAnswer question={question}/>
      : <OptionsAnswer question={question}/>;
}
