import styled, { css } from "styled-components";
import { COLOURS } from "@/constants/theme";
import type { AnswerVariant } from "../common/AnswerInput";

const highlight = (colour: string) => css`
   border-color: ${colour};
   color: ${colour};
   font-weight: bold;
`;

const VARIANT_STYLES = {
   default: undefined,
   correct: highlight(COLOURS.correct),
   incorrect: highlight(COLOURS.incorrect),
};

const MCQOption = styled.button<{ $variant: AnswerVariant }>`
   width: 100%;
   padding: 10px 10%;
   font-size: 17px;
   border-width: 3px;
   display: flex;
   justify-content: center;
   align-items: center;
   background-color: white;

   ${({ $variant }) => VARIANT_STYLES[$variant]}

   &:not(:disabled):hover {
      border-color: ${COLOURS.optionHoverBorder};
   }
`;

export default MCQOption;
