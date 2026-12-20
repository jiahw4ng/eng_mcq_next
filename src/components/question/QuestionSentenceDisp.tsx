import styled, { keyframes } from "styled-components";
import { QUESTION_KIND } from "@/constants/quiz";
import type { Question } from "@/definitions";
import { splitAroundWord } from "@/lib/utils/splitAroundWord";

const CHAR_FADE_IN_MS = 10;
const CHAR_DELAY_MS = 12;

export default function QuestionSentenceDisp({ question, num }: { question: Question; num: number }) {
   const { kindOfQn, sentence, wordToTest, def } = question;

   if (kindOfQn === QUESTION_KIND.definition) return <TypingAnim sentence={def ?? ""} num={num}/>;

   return <TypingAnim sentence={sentence} boldWord={wordToTest} num={num}/>;
}

function TypingAnim({ sentence, boldWord = null, num }: {
   sentence: string;
   boldWord?: string | null;
   num: number;
}) {
   const isBold = createBoldChecker(sentence, boldWord);

   return (
      <TypingAnimContainer>
         {`Q${num}. `}
         {sentence.split("").map((char, idx) => (
            <TypingAnimChar key={idx} $index={idx} $isBold={isBold(idx)}>
               {char}
            </TypingAnimChar>
         ))}
      </TypingAnimContainer>
   );
}

function createBoldChecker(sentence: string, boldWord: string | null) {
   if (boldWord === null) return () => false;

   const [before] = splitAroundWord(sentence, boldWord);
   const startIdx = before.length;
   const endIdx = startIdx + boldWord.length;

   return (charIdx: number) => charIdx >= startIdx && charIdx < endIdx;
}

const fadeIn = keyframes`
   from { opacity: 0 }
   to { opacity: 1 }
`;

const TypingAnimContainer = styled.div`
   display: block;
   width: 100%;
   overflow: hidden;
   word-break: break-word;
   font-size: 18px;
`;

const TypingAnimChar = styled.span<{ $index: number; $isBold: boolean }>`
   opacity: 0;
   animation: ${fadeIn} ${CHAR_FADE_IN_MS}ms linear forwards;
   animation-delay: ${({ $index }) => $index * CHAR_DELAY_MS}ms;
   font-weight: ${({ $isBold }) => $isBold ? "bold" : "normal"};
`;
