import Badge from "react-bootstrap/Badge";
import { QUESTION_KIND } from "@/constants/quiz";
import type { Question } from "@/definitions";

const BLANK_REGEX = /_+/g;

export default function QuestionExplanation({ question, num }: { question: Question; num?: number }) {
   const { typeOfWordTested, def } = question;
   const exampleSentence = getExampleSentence(question);

   return (
      <div className="vstack gap-4">
         <div className="fs-5 d-flex align-items-center">
            <strong className="me-2">
               {num && `${num}: `}{getHeadword(question)}
            </strong>
            <Badge bg="info" className="fw-normal">{typeOfWordTested}</Badge>
         </div>
         <div className="border-start border-5 border-dark ps-2">
            {def}
         </div>
         {exampleSentence &&
            <div className="p-2 fst-italic bg-secondary bg-opacity-10">
               {exampleSentence}
            </div>
         }
      </div>
   );
}

// only meaning and blank questions have a root word
const getHeadword = ({ rootWord, correctAns }: Question) => rootWord ?? correctAns;

function getExampleSentence({ kindOfQn, sentence, correctAns }: Question): string | null {
   switch (kindOfQn) {
      // the sentence has the misspelled word
      case QUESTION_KIND.spelling: return null;
      case QUESTION_KIND.blank: return sentence.replace(BLANK_REGEX, correctAns);
      default: return sentence;
   }
}
