import shuffle from "lodash/shuffle";
import QuestionApp from "@/components/question/QuestionApp";
import { DEMO_COLLECTION, QN_COL_DATA } from "@/constants/collections";
import { fetchNumQuestions } from "@/lib/mongodb/question-server-actions";
import { isActionError } from "@/lib/utils/actionResult";
import { oneTo } from "@/lib/utils/numbers";

export default async function DemoQuestionsPage() {
   const numDemoQns = await fetchNumQuestions(DEMO_COLLECTION);

   // this page is prerendered, so fail the build instead of deploying a page that only shows an error
   if (isActionError(numDemoQns)) throw new Error(`Unable to load demo questions: ${numDemoQns.error}`);

   return (
      <QuestionApp
         title={QN_COL_DATA[DEMO_COLLECTION].categoryName}
         qnNumArray={shuffle(oneTo(numDemoQns))}
         collection={DEMO_COLLECTION}
      />
   );
}
