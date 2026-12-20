"use client";

import type { ClozeFragment, ClozeParagraph } from "@/definitions";
import { type AnswerVariant, ClozeInput } from "../common/AnswerInput";

export type ClozeBlankView = {
   // 0-indexed
   qnIndex: number;
   answer: string;
   correctAnswers: string[];
   variant: AnswerVariant;
   isDisabled: boolean;
};

// taller lines leave space for the correct answers below each blank
const LINE_HEIGHT = { attempting: "40px", reviewing: "70px" };

export default function ClozePassage({ paragraphs, blanks, isSubmitted, onAnswerChange }: {
   paragraphs: ClozeParagraph[];
   blanks: ClozeBlankView[];
   isSubmitted: boolean;
   onAnswerChange: (qnIndex: number, answer: string) => void;
}) {
   const renderFragment = (fragment: ClozeFragment, fragmentIdx: number) => {
      if (fragment.type === "text") return <span key={fragmentIdx}>{fragment.text}</span>;

      return (
         <ClozeBlank
            key={fragmentIdx}
            blank={blanks[fragment.blankIdx]}
            isFirst={fragment.blankIdx === 0}
            isSubmitted={isSubmitted}
            onAnswerChange={onAnswerChange}
         />
      );
   };

   return (
      <article
         style={{
            lineHeight: isSubmitted ? LINE_HEIGHT.reviewing : LINE_HEIGHT.attempting,
            textAlign: "justify",
         }}
      >
         {paragraphs.map((paragraph, idx) => (
            <p key={idx} className={idx === paragraphs.length - 1 ? "" : "mb-5"}>
               {paragraph.map(renderFragment)}
            </p>
         ))}
      </article>
   );
}

function ClozeBlank({ blank, isFirst, isSubmitted, onAnswerChange }: {
   blank: ClozeBlankView;
   isFirst: boolean;
   isSubmitted: boolean;
   onAnswerChange: (qnIndex: number, answer: string) => void;
}) {
   const { qnIndex, answer, correctAnswers, variant, isDisabled } = blank;

   return (
      <span className="d-inline-block">
         <strong>Q{qnIndex + 1}.</strong>&nbsp;
         <span className="d-inline-flex align-items-center position-relative">
            <ClozeInput
               type="text"
               autoComplete="off"
               disabled={isDisabled}
               $variant={variant}
               autoFocus={isFirst}
               name={qnIndex.toString()}
               value={answer}
               onChange={e => onAnswerChange(qnIndex, e.target.value)}
            />
            {isSubmitted && <CorrectAnswers answers={correctAnswers}/>}
         </span>
      </span>
   );
}

function CorrectAnswers({ answers }: { answers: string[] }) {
   return (
      <small
         className="position-absolute start-0 end-0 text-muted fst-italic text-center text-nowrap lh-1"
         style={{ top: "36px" }}
      >
         {answers.join(" / ")}
      </small>
   );
}
