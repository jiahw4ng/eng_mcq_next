import { notFound } from "next/navigation";
import QuestionApp from "@/components/question/QuestionApp";
import type { Collections } from "@/definitions";
import { checkAuthForRoute } from "@/lib/auth/checkAuthForRoute";
import { fetchQuestionCategories } from "@/lib/data/category-queries";

export default async function RedoWrongQuestionsPage({ params }: { params: Promise<{ col: Collections }> }) {
   const user = await checkAuthForRoute();
   const { col } = await params;

   // col comes from the URL, so it might not be an actual collection
   const wrongQnNums = user.qnData[col]?.wrongQnNums ?? [];
   if (wrongQnNums.length === 0) notFound();

   const categories = await fetchQuestionCategories();

   return (
      <QuestionApp
         title={`${categories[col].displayName} - Redo Wrong Questions`}
         qnNumArray={wrongQnNums}
         collection={col}
         categories={categories}
         email={user.email}
         isRedoWrongQns
      />
   );
}
