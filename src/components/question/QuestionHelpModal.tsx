"use client";

import { BadgeInfo, BookText, CircleArrowRight } from "lucide-react";
import Button from "react-bootstrap/Button";
import { EXPLANATION_SECONDS } from "@/constants/quiz";
import InfoModal from "../common/InfoModal";

export default function QuestionHelpModal({ isShown, onHide }: {
   isShown: boolean;
   onHide: () => void;
}) {
   return (
      <InfoModal title="Help" isShown={isShown} onHide={onHide}>
         <div style={{ textAlign: "justify", lineHeight: "25px" }}>
            <p>You will be presented with a series of questions that test vocabulary, grammar or spelling.</p>
            <ul>
               <li>If there is a <strong>bolded</strong> word or phrase in the sentence, choose the option closest in meaning to it.</li>
               <li>If there is a <u>blank</u> in the sentence, choose the option that best fits the blank.</li>
               <li>If there is a <strong>misspelled</strong> word in the sentence, input the correct word. This is case sensitive.</li>
            </ul>
            <p>
               The <BadgeInfo size={21} strokeWidth={2}/> icon displays an explanation of the word/phrase tested in the question, while <BookText size={21} strokeWidth={2}/> keeps track of all the questions you answered wrongly. Clicking
               <Button variant="primary" size="sm" className="d-inline mx-2">
                  Next&nbsp;<CircleArrowRight size={20} strokeWidth={2} className="my-auto"/>
               </Button>
               (once you answered the current question) displays its explanation for {EXPLANATION_SECONDS} seconds, followed by the next question.
            </p>
         </div>
      </InfoModal>
   );
}
