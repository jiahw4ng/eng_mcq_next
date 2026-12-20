import { CLOZE_BLANK_STATUS } from "@/constants/quiz";
import type { ClozeBlankState, ClozeUserDat } from "@/definitions";

export function createClozeState(
   correctAnswers: string[][],
   previousAttempt: ClozeUserDat | undefined
): ClozeBlankState[] {
   const getInitialStatus = (blankIdx: number) => {
      if (!previousAttempt) return CLOZE_BLANK_STATUS.notSubmitted;

      return previousAttempt.correctAns.includes(blankIdx)
         ? CLOZE_BLANK_STATUS.correct
         : CLOZE_BLANK_STATUS.incorrect;
   };

   return correctAnswers.map((blankCorrectAns, blankIdx) => ({
      blankIdx,
      blankCorrectAns,
      answer: "",
      status: getInitialStatus(blankIdx),
   }));
}

export function gradeCloze(clozeState: ClozeBlankState[]): ClozeBlankState[] {
   return clozeState.map(blank => {
      const answer = blank.answer.trim();
      const isCorrect = blank.blankCorrectAns.includes(answer);

      return {
         ...blank,
         answer,
         status: isCorrect ? CLOZE_BLANK_STATUS.correct : CLOZE_BLANK_STATUS.incorrect,
      };
   });
}

export function getCorrectBlankIdxs(clozeState: ClozeBlankState[]): number[] {
   return clozeState
      .filter(({ status }) => status === CLOZE_BLANK_STATUS.correct)
      .map(({ blankIdx }) => blankIdx);
}
