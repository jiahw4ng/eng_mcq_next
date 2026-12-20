"use client";

import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { UNEXPECTED_ERROR_MESSAGE } from "@/constants/messages";
import { POINTS_PER_CORRECT_ANSWER } from "@/constants/quiz";
import type { Collections, Question, QuestionCategories, QuestionContextVal } from "@/definitions";
import { fetchQuestions } from "@/lib/data/question-server-actions";
import { fetchUserProfile, saveUserQuestionAttempt } from "@/lib/data/user-server-actions";
import { isDemoCollection } from "@/lib/questions/questionSets";
import { isActionError } from "@/lib/utils/actionResult";
import { delay } from "@/lib/utils/delay";
import { createRequiredContext } from "../common/createRequiredContext";

// makes the loading state visible during development
const DEV_FETCH_DELAY_MS = process.env.NODE_ENV === "development" ? 500 : 0;

const [QuestionContextProvider, useQuestionContext] =
   createRequiredContext<QuestionContextVal>("Question");

export { useQuestionContext };

export function QuestionProvider({
   collection,
   categories,
   qnNumArray,
   email,
   isRedoWrongQns,
   isThisSetRandom,
   children,
}: {
   collection: Collections;
   categories: QuestionCategories;
   qnNumArray: number[];
   email: string | null;
   isRedoWrongQns: boolean;
   isThisSetRandom: boolean;
   children: React.ReactNode;
}) {
   // the questions that are left, starting from the current one
   const [qnSequence, setQnSequence] = useState(qnNumArray);
   const [qnObj, setQnObj] = useState<Question | null>(null);
   const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
   const [numCorrect, setNumCorrect] = useState(0);
   const [numAttempted, setNumAttempted] = useState(0);
   const [userPoints, setUserPoints] = useState<number | null>(null);
   const [wronglyAnswered, setWronglyAnswered] = useState<Question[]>([]);
   const [finishedAt, setFinishedAt] = useState<Date | null>(null);

   const hasReachedEnd = qnSequence.length === 0;

   // null if the user's answers should not be saved
   const trackedEmail = isDemoCollection(collection) ? null : email;

   useEffect(() => {
      if (!trackedEmail) return;

      async function loadUserPoints(userEmail: string) {
         const profile = await fetchUserProfile(userEmail);
         if (isActionError(profile)) throw new Error(profile.error);

         setUserPoints(profile.score);
      }

      loadUserPoints(trackedEmail).catch(toastError);
   }, [trackedEmail]);

   useEffect(() => {
      if (qnSequence.length === 0) return;

      async function loadCurrentQuestion() {
         const questions = await fetchQuestions(collection, [qnSequence[0]]);
         await delay(DEV_FETCH_DELAY_MS);
         if (isActionError(questions)) throw new Error(questions.error);

         setQnObj(questions[0] ?? null);
      }

      loadCurrentQuestion().catch(toastError);
   }, [qnSequence, collection]);

   function handleAttempt(isAnswerCorrect: boolean, question: Question) {
      setIsCorrect(isAnswerCorrect);
      setNumAttempted(prev => prev + 1);

      if (isAnswerCorrect) {
         setNumCorrect(prev => prev + 1);
         toast.success("Correct!");
      } else {
         setWronglyAnswered(prev => [...prev, question]);
         toast.error("Sorry, that was incorrect.");
      }

      if (trackedEmail) {
         saveAttempt(trackedEmail, isAnswerCorrect, question).catch(toastError);
      }
   }

   async function saveAttempt(userEmail: string, isAnswerCorrect: boolean, question: Question) {
      const result = await saveUserQuestionAttempt({
         email: userEmail,
         collection,
         qnNum: question.qnNum,
         isCorrect: isAnswerCorrect,
         isRandomSet: isThisSetRandom,
      });
      if (isActionError(result)) throw new Error(result.error);

      // mirrors the score in the database, which was just updated
      if (isAnswerCorrect) {
         setUserPoints(prev => prev === null ? null : prev + POINTS_PER_CORRECT_ANSWER);
      }
   }

   function goToNextQn() {
      const isLastQn = qnSequence.length === 1;
      if (isLastQn) setFinishedAt(new Date());

      setQnObj(null);
      setIsCorrect(null);
      setQnSequence(prev => prev.slice(1));
   }

   function redoSet() {
      setWronglyAnswered([]);
      setNumAttempted(0);
      setNumCorrect(0);
      setIsCorrect(null);
      setQnObj(null);
      setFinishedAt(null);
      setQnSequence(qnNumArray);
      toast.success("Questions reset");
   }

   return (
      <QuestionContextProvider
         value={{
            collection,
            categories,
            qnObj,
            setInfo: {
               numQnsInSet: qnNumArray.length,
               currQnNum: qnNumArray.length - qnSequence.length + 1,
               hasReachedEnd,
               finishedAt,
               isRedoWrongQns,
            },
            userInfo: { userPoints, numCorrect, numAttempted, isCorrect, wronglyAnswered },
            callbacks: { handleAttempt, goToNextQn, redoSet },
         }}
      >
         {children}
      </QuestionContextProvider>
   );
}

function toastError(error: unknown) {
   toast.error(error instanceof Error ? error.message : UNEXPECTED_ERROR_MESSAGE);
}
