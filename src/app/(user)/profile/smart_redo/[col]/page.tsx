import { notFound } from "next/navigation";
import ErrorAlert from "@/components/common/ErrorAlert";
import QuestionApp from "@/components/question/QuestionApp";
import type { Collections } from "@/definitions";
import { checkAuthForRoute } from "@/lib/auth/checkAuthForRoute";
import { fetchQuestionCategories } from "@/lib/data/category-queries";
import { fetchSmartRedoQnNums } from "@/lib/data/redo-queries";
import { isActionError } from "@/lib/utils/actionResult";

export default async function SmartRedoPage({ params }: { params: Promise<{ col: Collections }> }) {
   const user = await checkAuthForRoute();
   const { col } = await params;

   const qnNums = await fetchSmartRedoQnNums(user.email, col);
   if (isActionError(qnNums)) return <ErrorAlert message="Unable to load this smart redo."/>;

   // also covers a col that is not an actual collection, as it comes from the URL
   if (qnNums.length === 0) notFound();

   const categories = await fetchQuestionCategories();

   return (
      <QuestionApp
         title={`${categories[col].displayName} - Smart Redo`}
         qnNumArray={qnNums}
         collection={col}
         categories={categories}
         email={user.email}
         isRedoWrongQns
      />
   );
}
