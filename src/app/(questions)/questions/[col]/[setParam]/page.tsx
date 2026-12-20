import { notFound } from "next/navigation";
import ErrorAlert from "@/components/common/ErrorAlert";
import QuestionApp from "@/components/question/QuestionApp";
import { QUESTION_COLLECTIONS } from "@/constants/collections";
import { SPECIAL_SET } from "@/constants/quiz";
import type { Collections } from "@/definitions";
import { checkAuthForRoute } from "@/lib/auth/checkAuthForRoute";
import { fetchQuestionCategories } from "@/lib/data/category-queries";
import { fetchNumQuestions } from "@/lib/data/question-server-actions";
import { getNumSets, getQuestionSet, isDemoCollection } from "@/lib/questions/questionSets";
import { isActionError } from "@/lib/utils/actionResult";
import { oneTo } from "@/lib/utils/numbers";

type StaticParams = {
   col: Collections,
   setParam: string
}

export const dynamicParams = false;

export async function generateStaticParams(): Promise<StaticParams[]> {
   const staticParams: StaticParams[] = [];
   const categories = await fetchQuestionCategories();

   // demo questions have their own route
   for (const col of QUESTION_COLLECTIONS.filter(col => !isDemoCollection(col))) {
      const totalNumQns = await fetchNumQuestions(col);
      if (isActionError(totalNumQns)) return [];

      const setNums = oneTo(getNumSets(totalNumQns, categories[col].setSize)).map(String);
      const setParams = [...setNums, ...Object.values(SPECIAL_SET)];

      staticParams.push(...setParams.map(setParam => ({ col, setParam })));
   }

   return staticParams;
}

export default async function QuestionSetPage({ params }: { params: Promise<StaticParams> }) {
   const user = await checkAuthForRoute();
   const { col, setParam } = await params;

   const totalNumQns = await fetchNumQuestions(col);
   if (isActionError(totalNumQns)) return <ErrorAlert message="Unable to load this question set."/>;

   const categories = await fetchQuestionCategories();
   const { randomDoneQnNums } = user.qnData[col];
   const questionSet = getQuestionSet(categories[col], setParam, totalNumQns, randomDoneQnNums);
   if (!questionSet) notFound();

   return (
      <QuestionApp
         title={questionSet.title}
         qnNumArray={questionSet.qnNums}
         collection={col}
         categories={categories}
         email={user.email}
         nextSetNum={questionSet.nextSetNum}
         isThisSetRandom={setParam === SPECIAL_SET.random}
      />
   );
}
