import styled, { css } from "styled-components";
import { COLOURS } from "@/constants/theme";

// how an answer is highlighted once it is submitted
export type AnswerVariant = "default" | "correct" | "incorrect";

const highlight = (colour: string) => css`
   color: ${colour};
   font-weight: bold;
   border-color: ${colour};
`;

const VARIANT_STYLES = {
   default: undefined,
   correct: highlight(COLOURS.correct),
   incorrect: highlight(COLOURS.incorrect),
};

const AnswerInput = styled.input<{ $variant: AnswerVariant }>`
   text-align: center;
   border: 2px solid ${COLOURS.inputBorder};
   border-radius: 5px;
   background-color: white;
   &:disabled {
      ${({ $variant }) => VARIANT_STYLES[$variant]}
   }
`;

export const ClozeInput = styled(AnswerInput)`
   width: 130px;
   height: 32px;
   margin: 0;
`;

export const SpellingInput = styled(AnswerInput)`
   width: 250px;
   height: 40px;
   font-size: 18px;
`;
