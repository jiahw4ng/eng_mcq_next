"use client";

import { ArrowLeftCircle, ArrowRightCircle } from "lucide-react";
import { useState } from "react";
import Button from "react-bootstrap/Button";
import Collapse from "react-bootstrap/Collapse";
import { MOCK_TEST_ITEM_STATUS } from "@/constants/quiz";
import { PAGE_BUTTON_COLOURS } from "@/constants/theme";
import type { MTClozeBlankState, MTState } from "@/definitions";
import { useMockTestContext } from "./MTProvider";

const PAGE_BUTTON_SIZE = "28px";

const COLOUR_BY_STATUS: Record<MTState["status"], string> = {
   [MOCK_TEST_ITEM_STATUS.notDone]: PAGE_BUTTON_COLOURS.notDone,
   [MOCK_TEST_ITEM_STATUS.done]: PAGE_BUTTON_COLOURS.done,
   [MOCK_TEST_ITEM_STATUS.correct]: PAGE_BUTTON_COLOURS.correct,
   [MOCK_TEST_ITEM_STATUS.incorrect]: PAGE_BUTTON_COLOURS.incorrect,
};

export default function MTPagination() {
   const { totalNumOfPages, currUserPage, handleNextPgClick, handlePrevPgClick } = useMockTestContext();

   const [arePageButtonsShown, setArePageButtonsShown] = useState(false);

   return (
      <>
         <div className="d-flex flex-row justify-content-center justify-content-md-end gap-3 mb-3">
            <Button
               variant="outline-secondary"
               onClick={handlePrevPgClick}
               className="d-flex align-items-center"
               disabled={currUserPage === 1}
            >
               <ArrowLeftCircle size={20}/>&nbsp;Prev
            </Button>
            <Button variant="secondary" onClick={() => setArePageButtonsShown(isShown => !isShown)}>
               Pages
            </Button>
            <Button
               variant="outline-secondary"
               onClick={handleNextPgClick}
               className="d-flex align-items-center"
               disabled={currUserPage === totalNumOfPages}
            >
               Next&nbsp;<ArrowRightCircle size={20}/>
            </Button>
         </div>

         <Collapse in={arePageButtonsShown}>
            <div>
               <PageButtons/>
            </div>
         </Collapse>
      </>
   );
}

function PageButtons() {
   const { questionStates, clozeBlankStates, totalNumOfPages } = useMockTestContext();

   return (
      <div className="d-flex flex-row flex-wrap justify-content-center mb-3">
         {questionStates.map(({ qnIndex, status }) => (
            <PageButton
               key={qnIndex}
               pageNum={qnIndex + 1}
               label={String(qnIndex + 1)}
               colour={COLOUR_BY_STATUS[status]}
               width={PAGE_BUTTON_SIZE}
            />
         ))}
         <PageButton pageNum={totalNumOfPages} label="Cloze" colour={getClozeColour(clozeBlankStates)}/>
      </div>
   );
}

function PageButton({ pageNum, label, colour, width }: {
   pageNum: number;
   label: string;
   colour: string;
   width?: string;
}) {
   const { currUserPage, handlePaginationClick } = useMockTestContext();

   return (
      <button
         style={{ width, height: PAGE_BUTTON_SIZE, backgroundColor: colour, fontSize: "12px" }}
         onClick={() => handlePaginationClick(pageNum)}
         className={currUserPage === pageNum ? "fw-bold text-decoration-underline" : ""}
      >
         {label}
      </button>
   );
}

function getClozeColour(blanks: MTClozeBlankState[]): string {
   const hasBlankWith = (status: MTState["status"]) => blanks.some(blank => blank.status === status);

   if (hasBlankWith(MOCK_TEST_ITEM_STATUS.notDone)) return PAGE_BUTTON_COLOURS.notDone;
   if (hasBlankWith(MOCK_TEST_ITEM_STATUS.done)) return PAGE_BUTTON_COLOURS.done;
   if (!hasBlankWith(MOCK_TEST_ITEM_STATUS.incorrect)) return PAGE_BUTTON_COLOURS.correct;
   if (hasBlankWith(MOCK_TEST_ITEM_STATUS.correct)) return PAGE_BUTTON_COLOURS.partiallyCorrect;

   return PAGE_BUTTON_COLOURS.incorrect;
}
