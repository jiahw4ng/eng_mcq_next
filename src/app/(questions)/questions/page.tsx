import Link from "next/link";
import { Suspense } from "react";
import Col from "react-bootstrap/Col";
import Container from "react-bootstrap/Container";
import Row from "react-bootstrap/Row";
import Skeleton from "react-loading-skeleton";
import ErrorAlert from "@/components/common/ErrorAlert";
import PageHeading from "@/components/common/PageHeading";
import { PRACTICE_COLLECTIONS } from "@/constants/collections";
import { SPECIAL_SET } from "@/constants/quiz";
import { questionSetPath } from "@/constants/routes";
import type { Collections, QuestionCategory } from "@/definitions";
import { checkAuthForRoute } from "@/lib/auth/checkAuthForRoute";
import { fetchQuestionCategories } from "@/lib/data/category-queries";
import { fetchNumQuestions } from "@/lib/data/question-server-actions";
import { getNumSets, getRandomSetCandidates, getSetBounds } from "@/lib/questions/questionSets";
import { isActionError } from "@/lib/utils/actionResult";
import { oneTo } from "@/lib/utils/numbers";

export const dynamic = "force-dynamic";

export default async function QuestionsHomePage() {
   const { qnData } = await checkAuthForRoute();
   const categories = await fetchQuestionCategories();

   return (
      <Container>
         <PageHeading>Question Sets</PageHeading>

         <Row>
            {PRACTICE_COLLECTIONS.map(collection => (
               <Col key={collection} xl={3} lg={4} md={6} className="mb-3">
                  <Suspense fallback={<Skeleton height={200}/>}>
                     <QuestionSetLinks
                        collection={collection}
                        category={categories[collection]}
                        randomDoneQnNums={qnData[collection].randomDoneQnNums}
                     />
                  </Suspense>
               </Col>
            ))}
         </Row>
      </Container>
   );
}

async function QuestionSetLinks({ collection, category, randomDoneQnNums }: {
   collection: Collections;
   category: QuestionCategory;
   randomDoneQnNums: number[];
}) {
   const { setSize, displayName } = category;

   const totalNumQns = await fetchNumQuestions(collection);
   if (isActionError(totalNumQns)) return <ErrorAlert message={`Unable to load ${displayName} sets.`}/>;

   const numRandomQns = Math.min(getRandomSetCandidates(totalNumQns, randomDoneQnNums).length, setSize);

   return (
      <div className="card h-100 bg-light border-0 shadow">
         <div className="card-header">{displayName}</div>
         <div className="card-body">
            <ul>
               {oneTo(getNumSets(totalNumQns, setSize)).map(setNum => {
                  const { firstQnNum, lastQnNum } = getSetBounds(setNum, setSize, totalNumQns);

                  return (
                     <li key={setNum}>
                        <Link href={questionSetPath(collection, setNum)}>
                           {`Set ${setNum} (${firstQnNum} to ${lastQnNum})`}
                        </Link>
                     </li>
                  );
               })}
               <li className="mt-2">
                  <Link href={questionSetPath(collection, SPECIAL_SET.random)}>
                     {numRandomQns} random questions
                  </Link>
               </li>
            </ul>
         </div>
      </div>
   );
}
