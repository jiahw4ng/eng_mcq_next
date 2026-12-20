"use client";

import { CircleCheck, CircleX } from "lucide-react";
import { COLOURS } from "@/constants/theme";
import type { MTQuestionState } from "@/definitions";
import { type AnswerVariant, SpellingInput } from "../common/AnswerInput";
import { getAnswerVariant } from "./getAnswerVariant";
import { useMockTestContext } from "./MTProvider";

export default function MTSpellingAnswer({ question }: { question: MTQuestionState }) {
   const { isMTSubmitted, handleAnswerChange } = useMockTestContext();

   const { qnIndex, answer } = question;
   const variant = getAnswerVariant(question);

   return (
      <>
         <small className="text-muted mb-2 mx-auto">The correct word should be:&ensp;</small>
         <div className="position-relative mx-auto">
            <SpellingInput
               disabled={isMTSubmitted}
               $variant={variant}
               type="text"
               value={answer}
               autoComplete="off"
               autoFocus
               onChange={e => handleAnswerChange(qnIndex, e.target.value)}
            />
            <ResultIcon variant={variant}/>
         </div>
      </>
   );
}

function ResultIcon({ variant }: { variant: AnswerVariant }) {
   if (variant === "default") return null;

   const Icon = variant === "correct" ? CircleCheck : CircleX;

   return (
      <Icon
         size={20}
         strokeWidth={3}
         color={COLOURS[variant]}
         className="position-absolute top-50 translate-middle-y"
         style={{ right: "10px" }}
      />
   );
}
