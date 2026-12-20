export const POINTS_PER_CORRECT_ANSWER = 10;

// ===== questions =====

export const QUESTION_KIND = {
   meaning: "meaning",
   spelling: "spelling",
   definition: "definition",
   blank: "blank",
} as const;

export const NUM_MCQ_OPTIONS = 4;

// questions in a smart redo
export const SMART_REDO_NUM_QNS = 10;

// how long students must look at the explanation before the next question
export const EXPLANATION_SECONDS = 5;

// values of the [setParam] route segment that are not set numbers
export const SPECIAL_SET = {
   random: "random",
   inOrder: "in-order",
} as const;

// ===== cloze =====

export const CLOZE_NUM_BLANKS = 15;
export const CLOZE_PASS_MARK = 8;
export const CLOZE_MAX_TRIES = 3;

// open to users who are not logged in
export const DEMO_CLOZE_NUM = 1;

export const CLOZE_BLANK_STATUS = {
   notSubmitted: "not submitted",
   correct: "correct",
   incorrect: "incorrect",
} as const;

// ===== mock tests =====

const MOCK_TEST_NUM_QUESTIONS = 32;

export const MOCK_TEST_MAX_SCORE = MOCK_TEST_NUM_QUESTIONS + CLOZE_NUM_BLANKS;

export const MOCK_TEST_ITEM_TYPE = {
   question: "question",
   clozeBlank: "cloze blank",
} as const;

export const MOCK_TEST_ITEM_STATUS = {
   notDone: "not done",
   done: "done",
   correct: "correct",
   incorrect: "incorrect",
} as const;
