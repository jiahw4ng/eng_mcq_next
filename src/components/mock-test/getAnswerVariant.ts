import { MOCK_TEST_ITEM_STATUS } from "@/constants/quiz";
import type { MTState } from "@/definitions";
import type { AnswerVariant } from "../common/AnswerInput";

// blank answers are not highlighted, even though they are marked as incorrect
export function getAnswerVariant({ status, answer }: MTState): AnswerVariant {
   if (status === MOCK_TEST_ITEM_STATUS.correct) return "correct";
   if (status === MOCK_TEST_ITEM_STATUS.incorrect && answer) return "incorrect";

   return "default";
}
