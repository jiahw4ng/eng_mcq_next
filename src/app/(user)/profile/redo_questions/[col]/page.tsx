import { notFound } from "next/navigation";
import QuestionApp from "@/components/question/QuestionApp";
import { QN_COL_DATA } from "@/constants/collections";
import type { Collections } from "@/definitions";
import { checkAuthForRoute } from "@/lib/auth/checkAuthForRoute";

export default async function RedoWrongQuestionsPage({ params }: { params: Promise<{ col: Collections }> }) {
   const user = await checkAuthForRoute();
   const { col } = await params;

   // col comes from the URL, so it might not be an actual collection
   const wrongQnNums = user.qnData[col]?.wrongQnNums ?? [];
   if (wrongQnNums.length === 0) notFound();

   return (
      <QuestionApp
         title={`${QN_COL_DATA[col].categoryName} - Redo Wrong Questions`}
         qnNumArray={wrongQnNums}
         collection={col}
         isRedoWrongQns
      />
   );
}
