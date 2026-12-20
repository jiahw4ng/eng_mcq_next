"use client";

import InfoModal from "../common/InfoModal";
import QuestionPaginatedExplanation from "./QuestionPaginatedExplanation";
import { useQuestionContext } from "./QuestionProvider";

export default function WrongQuestionsModal({ isShown, onHide }: {
   isShown: boolean;
   onHide: () => void;
}) {
   const { userInfo: { wronglyAnswered } } = useQuestionContext();

   return (
      <InfoModal title="Review Incorrect Questions" isShown={isShown} onHide={onHide}>
         <QuestionPaginatedExplanation questions={wronglyAnswered}/>
      </InfoModal>
   );
}
