"use client";

import Row from "react-bootstrap/Row";
import type { Cloze, QuestionsByCollection, UserProfileDocument } from "@/definitions";
import MTCloze from "./MTCloze";
import MTPagination from "./MTPagination";
import { MockTestProvider } from "./MTProvider";
import MTQuestion from "./MTQuestion";
import MTStatus from "./MTStatus";

export default function MockTestApp(props: {
   mockTestNumber: number;
   questions: QuestionsByCollection;
   cloze: Cloze;
   user: UserProfileDocument;
}) {
   return (
      <section style={{ fontSize: "17px" }}>
         <MockTestProvider {...props}>
            <Row className="mb-3">
               <MTQuestion/>
               <MTCloze/>
            </Row>
            <MTPagination/>
            <MTStatus/>
         </MockTestProvider>
      </section>
   );
}
