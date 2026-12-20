import sortBy from "lodash/sortBy";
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
import { CLOZE_NUM_BLANKS } from "@/constants/quiz";
import { clozePath } from "@/constants/routes";
import type { ClozeUserDat } from "@/definitions";
import { checkAuthForRoute } from "@/lib/auth/checkAuthForRoute";
import { fetchAllClozes } from "@/lib/mongodb/cloze-server-actions";
import { isActionError } from "@/lib/utils/actionResult";

export const dynamic = "force-dynamic";

export default async function ClozeHomePage() {
   const { clozeData } = await checkAuthForRoute();

   return (
      <Container>
         <PageHeading>Comprehension Cloze</PageHeading>
         <Suspense fallback={<Skeleton height={40}/>}>
            <ClozeTable clozeData={clozeData}/>
         </Suspense>
      </Container>
   );
}

async function ClozeTable({ clozeData }: { clozeData: ClozeUserDat[] }) {
   const clozes = await fetchAllClozes();
   if (isActionError(clozes)) return <ErrorAlert message="Unable to load the cloze passages."/>;

   return (
      <Row>
         <Col xl={6} lg={8} md={10} className="mx-auto">
            <Table striped="columns" className="shadow">
               <thead>
                  <tr>
                     <th>Cloze</th>
                     <th>Your score</th>
                  </tr>
               </thead>
               <tbody>
                  {sortBy(clozes, "qnNum").map(({ qnNum, title }) => {
                     const attempt = clozeData.find(cloze => cloze.qnNum === qnNum);

                     return (
                        <tr key={qnNum}>
                           <td>
                              <Link href={clozePath(qnNum)}>{`${qnNum}: ${title}`}</Link>
                           </td>
                           <td>
                              {attempt && `${attempt.correctAns.length} / ${CLOZE_NUM_BLANKS}`}
                           </td>
                        </tr>
                     );
                  })}
                  <MoreComingSoonRow numColumns={2}/>
               </tbody>
            </Table>
         </Col>
      </Row>
   );
}
