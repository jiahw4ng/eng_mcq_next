import shuffle from "lodash/shuffle";
import QuestionApp from "@/components/question/QuestionApp";
import { DEMO_COLLECTION } from "@/constants/collections";
import { fetchQuestionCategories } from "@/lib/data/category-queries";
import { fetchNumQuestions } from "@/lib/data/question-server-actions";
import { isActionError } from "@/lib/utils/actionResult";
import { oneTo } from "@/lib/utils/numbers";

export default async function DemoQuestionsPage() {
   const numDemoQns = await fetchNumQuestions(DEMO_COLLECTION);

   // this page is prerendered, so fail the build instead of deploying a page that only shows an error
   if (isActionError(numDemoQns)) throw new Error(`Unable to load demo questions: ${numDemoQns.error}`);

   const categories = await fetchQuestionCategories();

   return (
      <QuestionApp
         title={categories[DEMO_COLLECTION].displayName}
         qnNumArray={shuffle(oneTo(numDemoQns))}
         collection={DEMO_COLLECTION}
         categories={categories}
      />
   );
}
