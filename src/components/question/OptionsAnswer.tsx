"use client";

import shuffle from "lodash/shuffle";
import { useState } from "react";
import type { Question } from "@/definitions";
import type { AnswerVariant } from "../common/AnswerInput";
import MCQOption from "./MCQOption";
import { useQuestionContext } from "./QuestionProvider";

export default function OptionsAnswer({ question }: { question: Question }) {
   const { callbacks: { handleAttempt } } = useQuestionContext();

   const [shuffledOptions] = useState(() => shuffle(question.options));
   const [selectedOption, setSelectedOption] = useState<string | null>(null);

   const isAnswered = selectedOption !== null;

   function selectOption(option: string) {
      setSelectedOption(option);
      handleAttempt(option === question.correctAns, question);
   }

   // once answered, reveal the correct option whether or not it was selected
   function getVariant(option: string): AnswerVariant {
      if (!isAnswered) return "default";
      if (option === question.correctAns) return "correct";
      if (option === selectedOption) return "incorrect";

      return "default";
   }

   return (
      <div className="vstack gap-3">
         {shuffledOptions.map(option => (
            <MCQOption
               key={option}
               disabled={isAnswered}
               onClick={() => selectOption(option)}
               $variant={getVariant(option)}
            >
               {option}
            </MCQOption>
         ))}
      </div>
   );
}
