"use client";

import Container from "react-bootstrap/Container";
import Row from "react-bootstrap/Row";
import type { Collections } from "@/definitions";
import PageHeading from "../common/PageHeading";
import QuestionEndUI from "./QuestionEndUI";
import QuestionLeftUI from "./QuestionLeftUI";
import QuestionProgressBar from "./QuestionProgressBar";
import { QuestionProvider, useQuestionContext } from "./QuestionProvider";
import QuestionRightUI from "./QuestionRightUI";

type QuestionAppProps = {
   title: string;
   qnNumArray: number[];
   collection: Collections;
   // null if the user's answers should not be saved
   email?: string | null;
   nextSetNum?: number | null;
   isThisSetRandom?: boolean;
   isRedoWrongQns?: boolean;
};

export default function QuestionApp({
   title,
   qnNumArray,
   collection,
   email = null,
   nextSetNum = null,
   isThisSetRandom = false,
   isRedoWrongQns = false,
}: QuestionAppProps) {
   return (
      <Container>
         <PageHeading>{title}</PageHeading>
         <Row>
            <QuestionProvider
               qnNumArray={qnNumArray}
               collection={collection}
               email={email}
               isRedoWrongQns={isRedoWrongQns}
               isThisSetRandom={isThisSetRandom}
            >
               <QuestionSetContent nextSetNum={nextSetNum} isThisSetRandom={isThisSetRandom}/>
            </QuestionProvider>
         </Row>
      </Container>
   );
}

function QuestionSetContent({ nextSetNum, isThisSetRandom }: {
   nextSetNum: number | null;
   isThisSetRandom: boolean;
}) {
   const { setInfo: { hasReachedEnd } } = useQuestionContext();

   if (hasReachedEnd) {
      return <QuestionEndUI nextSetNum={nextSetNum} isThisSetRandom={isThisSetRandom}/>;
   }

   return (
      <>
         <QuestionLeftUI/>
         <QuestionRightUI/>
         <QuestionProgressBar/>
      </>
   );
}
