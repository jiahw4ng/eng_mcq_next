import Container from "react-bootstrap/Container";
import type { ActionResult, Cloze, Collections, QuestionsByCollection, UserProfileDocument } from "@/definitions";
import { fetchCloze } from "@/lib/mongodb/cloze-server-actions";
import { fetchMockTestData } from "@/lib/mongodb/mock-test-queries";
import { fetchQuestions } from "@/lib/mongodb/question-server-actions";
import { isActionError } from "@/lib/utils/actionResult";
import ErrorAlert from "../common/ErrorAlert";
import PageHeading from "../common/PageHeading";
import MockTestApp from "./MockTestApp";

export default async function MockTest({ mockTestNumber, user }: {
   mockTestNumber: number;
   user: UserProfileDocument;
}) {
   const mockTestData = await fetchMockTestData(mockTestNumber);
   if (isActionError(mockTestData)) return <ErrorAlert message="Unable to load this mock test."/>;

   const questions = await loadQuestions(mockTestData.qnNums);
   const cloze = await loadCloze(mockTestData.clozePassage);

   return (
      <Container>
         <PageHeading>Mock Test {mockTestNumber}</PageHeading>
         <MockTestApp
            mockTestNumber={mockTestNumber}
            questions={questions}
            cloze={cloze}
            user={user}
         />
      </Container>
   );
}

async function loadQuestions(
   qnNums: Partial<Record<Collections, number[]>>
): Promise<QuestionsByCollection> {
   const questions: QuestionsByCollection = {};

   for (const [collection, collectionQnNums] of Object.entries(qnNums) as [Collections, number[]][]) {
      questions[collection] = throwIfError(await fetchQuestions(collection, collectionQnNums));
   }

   return questions;
}

const loadCloze = async (clozeNum: number): Promise<Cloze> => throwIfError(await fetchCloze(clozeNum));

// shows the error page
function throwIfError<T>(result: ActionResult<T>): T {
   if (isActionError(result)) throw new Error(result.error);
   return result;
}
