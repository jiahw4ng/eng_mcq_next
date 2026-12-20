"use client";

import { CircleCheck, CircleX } from "lucide-react";
import { QUESTION_KIND } from "@/constants/quiz";
import type { MTQuestionState, QuestionKind } from "@/definitions";
import { getAnswerVariant } from "./getAnswerVariant";
import { useMockTestContext } from "./MTProvider";

const INSTRUCTIONS: Partial<Record<QuestionKind, string>> = {
   [QUESTION_KIND.meaning]: "Select the word that matches the meaning:",
   [QUESTION_KIND.blank]: "Select the best word for the blank:",
};

const VARIANT_STYLES = {
   default: { className: "", icon: null },
   correct: { className: "text-success fw-bold", icon: <CircleCheck size={17} strokeWidth={3}/> },
   incorrect: { className: "text-danger fw-bold", icon: <CircleX size={17} strokeWidth={3}/> },
};

export default function MTOptions({ question }: { question: MTQuestionState }) {
   const { kindOfQn, options } = question.qnObj;

   return (
      <>
         <small className="text-muted mb-2 mx-auto">{INSTRUCTIONS[kindOfQn]}</small>
         <div>
            {options?.map(option => <Option key={option} question={question} option={option}/>)}
         </div>
      </>
   );
}

function Option({ question, option }: { question: MTQuestionState; option: string }) {
   const { isMTSubmitted, handleAnswerChange } = useMockTestContext();

   const { qnIndex, answer } = question;
   const isSelected = answer === option;
   const { className, icon } = VARIANT_STYLES[isSelected ? getAnswerVariant(question) : "default"];

   // radio buttons do not fire a change event when they are already selected
   const unselect = () => handleAnswerChange(qnIndex, "");

   return (
      <label className={`d-flex align-items-center ${className}`}>
         <input
            type="radio"
            name="options"
            disabled={isMTSubmitted}
            value={option}
            checked={isSelected}
            onChange={() => handleAnswerChange(qnIndex, option)}
            onClick={isSelected ? unselect : undefined}
         />
         &nbsp;{option}&nbsp;{icon}
      </label>
   );
}
