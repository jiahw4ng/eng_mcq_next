import type { MOCK_TEST_ITEM_STATUS, MOCK_TEST_ITEM_TYPE } from "@/constants/quiz";
import type { ClozeParagraph } from "./qnTypes/clozeTypes";
import type { Collections, Question } from "./qnTypes/questionTypes";
import type { ValueOf } from "./utilTypes";

type MTItemStateBase = {
   // 0-indexed position in the mock test
   qnIndex: number;
   answer: string;
   status: ValueOf<typeof MOCK_TEST_ITEM_STATUS>;
};

export type MTQuestionState = MTItemStateBase & {
   type: typeof MOCK_TEST_ITEM_TYPE.question;
   collection: Collections;
   qnObj: Question;
};

export type MTClozeBlankState = MTItemStateBase & {
   type: typeof MOCK_TEST_ITEM_TYPE.clozeBlank;
   clozeBlankCorrectAns: string[];
};

export type MTState = MTQuestionState | MTClozeBlankState;

export type MTContextValue = {
   questionStates: MTQuestionState[];
   clozeBlankStates: MTClozeBlankState[];
   maximumMTScore: number;

   clozeParagraphs: ClozeParagraph[];

   totalNumOfPages: number;
   currUserPage: number;
   handleNextPgClick: () => void;
   handlePrevPgClick: () => void;
   handlePaginationClick: (pageNum: number) => void;

   isMTSubmitted: boolean;
   finalMTScore: number;

   submitMockTest: () => void;
   // an empty answer marks the item as not done
   handleAnswerChange: (qnIndex: number, answer: string) => void;
   handleResetAllCloze: () => void;
   resetMockTest: () => void;
}

export type MTDataType = {
   mockTestNumber: number;
   qnNums: Partial<Record<Collections, number[]>>;
   clozePassage: number
}
