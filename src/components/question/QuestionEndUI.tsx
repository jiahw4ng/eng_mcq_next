"use client";

import { BookText, CircleCheckBig, Lightbulb } from "lucide-react";
import { DateTime } from "luxon";
import Link from "next/link";
import React, { useState } from "react";
import Button from "react-bootstrap/Button";
import Card from "react-bootstrap/Card";
import Col from "react-bootstrap/Col";
import Container from "react-bootstrap/Container";
import Row from "react-bootstrap/Row";
import { QN_COL_DATA } from "@/constants/collections";
import { questionSetPath, ROUTES } from "@/constants/routes";
import { isDemoCollection } from "@/lib/questions/questionSets";
import { toPercent } from "@/lib/utils/numbers";
import { reloadPage } from "@/lib/utils/reloadPage";
import { useQuestionContext } from "./QuestionProvider";
import WrongQuestionsModal from "./WrongQuestionsModal";

export default function QuestionEndUI({ nextSetNum, isThisSetRandom }: {
   nextSetNum: number | null;
   isThisSetRandom: boolean;
}) {
   const { callbacks: { redoSet } } = useQuestionContext();

   return (
      <Col lg={8} className="mx-auto">
         <Card body className="shadow-lg border-0">
            <div className="vstack gap-4 p-3">
               <CircleCheckBig size={48} className="text-primary mx-auto"/>

               <div className="text-center">
                  <CompletionMessage/>
                  <FinishTime/>
               </div>

               <div className="d-flex justify-content-center hstack gap-3">
                  <Button variant="danger" onClick={redoSet}>Redo This Set</Button>

                  {isThisSetRandom &&
                     <Button variant="secondary" className="d-flex align-items-center" onClick={reloadPage}>
                        <Lightbulb/>&nbsp;New Random Set
                     </Button>
                  }

                  <ContinueLink nextSetNum={nextSetNum}/>
               </div>

               <Container>
                  <Row>
                     <Col md={6} className="border-0 bg-warning-subtle rounded p-3 text-center">
                        <Results/>
                     </Col>
                     <Col md={6} className="d-flex align-items-center justify-content-center mt-md-0 mt-3">
                        <ViewWrongQuestionsButton/>
                     </Col>
                  </Row>
               </Container>
            </div>
         </Card>
      </Col>
   );
}

function CompletionMessage() {
   const { collection, setInfo: { isRedoWrongQns } } = useQuestionContext();

   const getMessage = () => {
      if (isDemoCollection(collection)) return "You completed the demo questions";
      if (isRedoWrongQns) return `You finished a review of wrong questions for ${QN_COL_DATA[collection].categoryName}`;

      return "You completed this set";
   };

   return <h4>{getMessage()}</h4>;
}

function FinishTime() {
   const { setInfo: { finishedAt } } = useQuestionContext();
   if (!finishedAt) return null;

   return (
      <small className="text-secondary">
         Finished on {DateTime.fromJSDate(finishedAt).toLocaleString(DateTime.DATETIME_MED_WITH_WEEKDAY)}
      </small>
   );
}

function ContinueLink({ nextSetNum }: { nextSetNum: number | null }) {
   const { collection, setInfo: { isRedoWrongQns } } = useQuestionContext();

   const getLink = () => {
      if (nextSetNum) return { href: questionSetPath(collection, nextSetNum), label: "Next Set" };
      if (isRedoWrongQns) return { href: ROUTES.profile, label: "Back to Your Profile" };
      if (isDemoCollection(collection)) return null;

      return { href: ROUTES.questions, label: "Back to Set List" };
   };

   const link = getLink();
   return link && <Link className="btn btn-secondary" href={link.href}>{link.label}</Link>;
}

function Results() {
   const { userInfo: { numCorrect, numAttempted } } = useQuestionContext();

   return (
      <div className="hstack gap-3 d-inline-flex">
         <Result label="Correct" className="text-success">{numCorrect}</Result>
         <div className="vr"/>
         <Result label="Total" className="text-primary">{numAttempted}</Result>
         <div className="vr"/>
         <Result label="Result" className="text-danger">{toPercent(numCorrect, numAttempted)}%</Result>
      </div>
   );
}

function Result({ label, className, children }: {
   label: string;
   className: string;
   children: React.ReactNode;
}) {
   return (
      <div className="text-center">
         {label}<br/><span className={`fs-5 ${className}`}>{children}</span>
      </div>
   );
}

function ViewWrongQuestionsButton() {
   const [isShown, setIsShown] = useState(false);

   return (
      <>
         <Button className="d-flex align-items-center" size="lg" onClick={() => setIsShown(true)}>
            <BookText/>&nbsp;View Incorrect Questions
         </Button>
         <WrongQuestionsModal isShown={isShown} onHide={() => setIsShown(false)}/>
      </>
   );
}
