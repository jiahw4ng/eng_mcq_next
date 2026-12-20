"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Search } from "lucide-react";
import { useEffect } from "react";
import Button from "react-bootstrap/Button";
import { useForm } from "react-hook-form";
import { z } from "zod";
import type { Question } from "@/definitions";
import { requiredStringSchema } from "@/lib/zod/fields";
import { type AnswerVariant, SpellingInput } from "../common/AnswerInput";
import { useQuestionContext } from "./QuestionProvider";

const spellingSchema = z.object({ correctedWord: requiredStringSchema });

type SpellingFields = z.infer<typeof spellingSchema>;

export default function SpellingAnswer({ question }: { question: Question }) {
   const { userInfo: { isCorrect }, callbacks: { handleAttempt } } = useQuestionContext();

   const { register, handleSubmit, setFocus, formState: { isValid } } = useForm<SpellingFields>({
      resolver: zodResolver(spellingSchema),
      defaultValues: { correctedWord: "" },
   });

   useEffect(() => {
      setFocus("correctedWord");
   }, [setFocus]);

   const isAnswered = isCorrect !== null;

   const checkAnswer = ({ correctedWord }: SpellingFields) =>
      handleAttempt(correctedWord.trim() === question.correctAns, question);

   return (
      <form onSubmit={handleSubmit(checkAnswer)} className="border-0 shadow rounded-2 p-3">
         <label className="text-center">
            The bolded word should be:
            <SpellingInput
               {...register("correctedWord")}
               type="text"
               disabled={isAnswered}
               autoComplete="off"
               $variant={getVariant(isCorrect)}
            />
         </label>

         <Button
            className="d-flex align-items-center justify-content-center mx-auto mt-2 w-50"
            variant="secondary"
            type="submit"
            disabled={!isValid || isAnswered}
         >
            Check<Search size={22} strokeWidth={2} className="ms-1"/>
         </Button>
      </form>
   );
}

function getVariant(isCorrect: boolean | null): AnswerVariant {
   if (isCorrect === null) return "default";
   return isCorrect ? "correct" : "incorrect";
}
