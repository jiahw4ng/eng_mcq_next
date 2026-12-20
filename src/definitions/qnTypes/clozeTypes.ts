import type { CLOZE_BLANK_STATUS } from "@/constants/quiz";
import type { ValueOf } from "../utilTypes";

export type Cloze = {
   qnNum: number,
   title: string,
   passage: string
}

export type ClozeFragment =
   | { type: "text", text: string }
   | { type: "blank", blankIdx: number };

export type ClozeParagraph = ClozeFragment[];

export type ParsedClozePassage = {
   paragraphs: ClozeParagraph[],
   // the accepted answers of each blank
   correctAnswers: string[][]
}

export type ClozeBlankState = {
   blankIdx: number;
   blankCorrectAns: string[];
   answer: string;
   status: ValueOf<typeof CLOZE_BLANK_STATUS>;
};

export type ClozeContextVal = {
   clozeState: ClozeBlankState[],
   clozeParagraphs: ClozeParagraph[],
   clozeTitle: string,
   score: number,
   triesLeft: number,
   isClozeSubmitted: boolean,
   handleBlankUpdate: (blankIdx: number, answer: string) => void,
   handleResetAllBlanks: () => void,
   submitCloze: () => void,
   resetCloze: () => void
}
