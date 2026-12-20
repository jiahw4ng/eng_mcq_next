import Link from "next/link";
import { Suspense } from "react";
import Col from "react-bootstrap/Col";
import Container from "react-bootstrap/Container";
import Row from "react-bootstrap/Row";
import Table from "react-bootstrap/Table";
import Skeleton from "react-loading-skeleton";
import ErrorAlert from "@/components/common/ErrorAlert";
import MoreComingSoonRow from "@/components/common/MoreComingSoonRow";
import PageHeading from "@/components/common/PageHeading";
import { MOCK_TEST_MAX_SCORE } from "@/constants/quiz";
import { mockTestPath } from "@/constants/routes";
import type { MockTestUserDat } from "@/definitions";
import { checkAuthForRoute } from "@/lib/auth/checkAuthForRoute";
import { fetchNumMockTests } from "@/lib/mongodb/mock-test-queries";
import { isActionError } from "@/lib/utils/actionResult";
import { oneTo } from "@/lib/utils/numbers";

export const dynamic = "force-dynamic";

export default async function MockTestsHomePage() {
   const { mockTestData } = await checkAuthForRoute();

   return (
      <Container>
         <PageHeading>Mock Tests</PageHeading>
         <Suspense fallback={<Skeleton height={40}/>}>
            <MockTestsTable mockTestData={mockTestData}/>
         </Suspense>
      </Container>
   );
}

async function MockTestsTable({ mockTestData }: { mockTestData: MockTestUserDat[] }) {
   const numMockTests = await fetchNumMockTests();
   if (isActionError(numMockTests)) return <ErrorAlert message="Unable to load the mock tests."/>;

   return (
      <Row>
         <Col xl={6} lg={8} md={10} className="mx-auto">
            <Table striped="columns" className="shadow">
               <thead>
                  <tr>
                     <th>Number</th>
                     <th>Your score</th>
                     <th>Date attempted</th>
                  </tr>
               </thead>
               <tbody>
                  {oneTo(numMockTests).map(mockTestNum => {
                     const attempt = mockTestData.find(test => test.mockTestNumber === mockTestNum);

                     return (
                        <tr key={mockTestNum}>
                           <td>
                              <Link href={mockTestPath(mockTestNum)}>{`Mock Test ${mockTestNum}`}</Link>
                           </td>
                           <td>{attempt && `${attempt.score} / ${MOCK_TEST_MAX_SCORE}`}</td>
                           <td>{attempt?.dateAttempted && formatDateTime(attempt.dateAttempted)}</td>
                        </tr>
                     );
                  })}
                  <MoreComingSoonRow numColumns={3}/>
               </tbody>
            </Table>
         </Col>
      </Row>
   );
}

const formatDateTime = (date: Date) => `${date.toLocaleDateString()} ${date.toLocaleTimeString()}`;
