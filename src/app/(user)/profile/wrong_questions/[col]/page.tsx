import { RotateCcw } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Container from "react-bootstrap/Container";
import Skeleton from "react-loading-skeleton";
import PageHeading from "@/components/common/PageHeading";
import QuestionPaginatedExplanation from "@/components/question/QuestionPaginatedExplanation";
import { redoQuestionsPath } from "@/constants/routes";
import type { Collections } from "@/definitions";
import { checkAuthForRoute } from "@/lib/auth/checkAuthForRoute";
import { fetchQuestionCategories } from "@/lib/data/category-queries";
import { fetchQuestions } from "@/lib/data/question-server-actions";
import { isActionError } from "@/lib/utils/actionResult";

export const dynamic = "force-dynamic";

export default async function WrongQuestionsPage({ params }: { params: Promise<{ col: Collections }> }) {
   const user = await checkAuthForRoute();
   const { col } = await params;

   // col comes from the URL, so it might not be an actual collection
   const wrongQnNums = user.qnData[col]?.wrongQnNums ?? [];
   if (wrongQnNums.length === 0) notFound();

   const categories = await fetchQuestionCategories();

   return (
      <Container>
         <PageHeading>{categories[col].displayName}: Incorrect Questions</PageHeading>

         <Suspense fallback={<Skeleton height={40}/>}>
            <WrongQuestions wrongQnNums={wrongQnNums} collection={col}/>
         </Suspense>

         <div className="d-flex my-3">
            <Link
               href={redoQuestionsPath(col)}
               className="btn btn-warning fw-bold mx-auto d-flex align-items-center gap-1"
            >
               <RotateCcw/>Redo Questions
            </Link>
         </div>
      </Container>
   );
}

async function WrongQuestions({ wrongQnNums, collection }: {
   wrongQnNums: number[];
   collection: Collections;
}) {
   const questions = await fetchQuestions(collection, wrongQnNums);
   if (isActionError(questions)) return <p>Error loading incorrect questions.</p>;

   return <QuestionPaginatedExplanation questions={questions}/>;
}
