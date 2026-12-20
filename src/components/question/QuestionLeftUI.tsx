"use client";

import { BadgeInfo, BookText, CircleArrowRight } from "lucide-react";
import { useState } from "react";
import Button from "react-bootstrap/Button";
import Card from "react-bootstrap/Card";
import Col from "react-bootstrap/Col";
import Spinner from "react-bootstrap/Spinner";
import Skeleton from "react-loading-skeleton";
import { getDemoQnCategoryName, isDemoCollection } from "@/lib/questions/questionSets";
import InfoModal from "../common/InfoModal";
import QuestionExplanation from "./QuestionExplanation";
import QuestionHelpModal from "./QuestionHelpModal";
import { useQuestionContext } from "./QuestionProvider";
import QuestionSentenceDisp from "./QuestionSentenceDisp";
import WrongQuestionsModal from "./WrongQuestionsModal";

export default function QuestionLeftUI() {
   return (
      <Col lg={8} md={7}>
         <SentenceCard/>
         <Toolbar/>
      </Col>
   );
}

function SentenceCard() {
   const { collection, qnObj, setInfo: { currQnNum } } = useQuestionContext();

   return (
      <Card className="mb-3 shadow border-0">
         {qnObj && isDemoCollection(collection) &&
            <Card.Header>
               <small>From {getDemoQnCategoryName(qnObj.qnNum)}</small>
            </Card.Header>
         }
         <Card.Body>
            {qnObj ? <QuestionSentenceDisp question={qnObj} num={currQnNum}/> : <Skeleton height="24px"/>}
         </Card.Body>
      </Card>
   );
}

function Toolbar() {
   const {
      collection,
      setInfo: { isRedoWrongQns },
      userInfo: { isCorrect },
      callbacks: { handleNextQnBtnClick }
   } = useQuestionContext();

   const isDemo = isDemoCollection(collection);

   return (
      <section className="hstack gap-3 mb-3">
         {!isDemo && !isRedoWrongQns && <UserPoints/>}

         <div className="ms-auto"/>

         {isDemo && <HelpButton/>}
         <ExplanationButton/>
         <WrongQuestionsButton/>

         <Button
            variant="primary"
            className="d-flex align-items-center justify-content-center px-4"
            disabled={isCorrect === null}
            onClick={handleNextQnBtnClick}
         >
            <strong>Next&nbsp;</strong><CircleArrowRight size={22} strokeWidth={2}/>
         </Button>
      </section>
   );
}

function UserPoints() {
   const { userInfo: { userPoints } } = useQuestionContext();

   return (
      <div className="border border-2 border-warning rounded-2 px-2 py-1 fw-bold">
         {userPoints === null
            ? <Spinner animation="border" size="sm" className="mx-4" variant="secondary"/>
            : <span>Points: {userPoints}</span>
         }
      </div>
   );
}

function HelpButton() {
   const [isShown, setIsShown] = useState(false);

   return (
      <>
         <Button variant="link" className="p-0" onClick={() => setIsShown(true)}>
            Help
         </Button>
         <QuestionHelpModal isShown={isShown} onHide={() => setIsShown(false)}/>
      </>
   );
}

function ExplanationButton() {
   const { qnObj, userInfo: { isCorrect } } = useQuestionContext();
   const [isShown, setIsShown] = useState(false);

   return (
      <>
         <button
            className="border-0 bg-transparent p-0"
            disabled={isCorrect === null}
            onClick={() => setIsShown(true)}
         >
            <BadgeInfo size={25} strokeWidth={2}/>
         </button>
         <InfoModal title="Explanation" isShown={isShown} onHide={() => setIsShown(false)}>
            {qnObj && <QuestionExplanation question={qnObj}/>}
         </InfoModal>
      </>
   );
}

function WrongQuestionsButton() {
   const { userInfo: { wronglyAnswered } } = useQuestionContext();
   const [isShown, setIsShown] = useState(false);

   return (
      <>
         <button
            className="border-0 bg-transparent p-0"
            disabled={wronglyAnswered.length === 0}
            onClick={() => setIsShown(true)}
         >
            <BookText size={25} strokeWidth={2}/>
         </button>
         <WrongQuestionsModal isShown={isShown} onHide={() => setIsShown(false)}/>
      </>
   );
}
