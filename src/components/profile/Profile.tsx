"use client";

import React from "react";
import Accordion from "react-bootstrap/Accordion";
import Col from "react-bootstrap/Col";
import Container from "react-bootstrap/Container";
import Row from "react-bootstrap/Row";
import { CLOZE_NUM_BLANKS, MOCK_TEST_MAX_SCORE } from "@/constants/quiz";
import { clozePath, mockTestPath } from "@/constants/routes";
import type { QuestionCategories, UserProfileDocument } from "@/definitions";
import AccountDetails from "./AccountDetails";
import AttemptsTable from "./AttemptsTable";
import EraseDataButton from "./EraseDataButton";
import QuestionStats from "./QuestionStats";

export default function Profile({ user, categories }: {
   user: UserProfileDocument;
   categories: QuestionCategories;
}) {
   const { qnData, clozeData, mockTestData, email } = user;

   const clozeAttempts = clozeData.map(({ qnNum, correctAns }) => ({
      num: qnNum,
      score: correctAns.length,
   }));

   const mockTestAttempts = mockTestData.map(({ mockTestNumber, score }) => ({
      num: mockTestNumber,
      score,
   }));

   return (
      <Container>
         <AccountDetails user={user}/>

         <Row>
            <Col xl={8} lg={10} className="mx-auto">
               <Accordion alwaysOpen className="shadow-lg">
                  <StatsSection title="Questions">
                     <QuestionStats qnData={qnData} categories={categories}/>
                  </StatsSection>
                  <StatsSection title="Clozes">
                     <AttemptsTable
                        itemName="Cloze"
                        attempts={clozeAttempts}
                        maxScore={CLOZE_NUM_BLANKS}
                        getPath={clozePath}
                        emptyMessage="You have not attempted any Cloze passages yet!"
                     />
                  </StatsSection>
                  <StatsSection title="Mock Tests">
                     <AttemptsTable
                        itemName="Mock Test"
                        attempts={mockTestAttempts}
                        maxScore={MOCK_TEST_MAX_SCORE}
                        getPath={mockTestPath}
                        emptyMessage="You have not attempted any mock tests yet!"
                     />
                  </StatsSection>
               </Accordion>
            </Col>
         </Row>

         {/* TODO: add a button to change password */}
         <div className="d-flex justify-content-center mt-3">
            <EraseDataButton email={email}/>
         </div>
      </Container>
   );
}

function StatsSection({ title, children }: { title: string; children: React.ReactNode }) {
   return (
      <Accordion.Item eventKey={title}>
         <Accordion.Header><strong>{title}</strong></Accordion.Header>
         <Accordion.Body>{children}</Accordion.Body>
      </Accordion.Item>
   );
}
