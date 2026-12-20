"use client";

import range from "lodash/range";
import { useState } from "react";
import Pagination from "react-bootstrap/Pagination";
import type { Question } from "@/definitions";
import QuestionExplanation from "./QuestionExplanation";

const QNS_PER_PAGE = 10;
const MAX_PAGE_LINKS = 3;

export default function QuestionPaginatedExplanation({ questions }: { questions: Question[] }) {
   const [currPage, setCurrPage] = useState(1);

   if (questions.length === 0) {
      return <section className="text-center text-secondary">You have no incorrect questions yet</section>;
   }

   const totalNumOfPages = Math.ceil(questions.length / QNS_PER_PAGE);
   const { firstQnNum, lastQnNum } = getPageBounds(currPage, questions.length);

   return (
      <section>
         {totalNumOfPages > 1 &&
            <Pagination size="sm">
               <Pagination.First onClick={() => setCurrPage(1)}/>
               {getLinkedPages(currPage, totalNumOfPages).map(pageNum => {
                  const page = getPageBounds(pageNum, questions.length);

                  return (
                     <Pagination.Item
                        key={pageNum}
                        active={pageNum === currPage}
                        onClick={() => setCurrPage(pageNum)}
                        style={{ width: "70px", textAlign: "center" }}
                     >
                        {`${page.firstQnNum} - ${page.lastQnNum}`}
                     </Pagination.Item>
                  );
               })}
               <Pagination.Last onClick={() => setCurrPage(totalNumOfPages)}/>
            </Pagination>
         }
         <div className="vstack gap-5">
            {questions.slice(firstQnNum - 1, lastQnNum).map((question, idx) => (
               <QuestionExplanation key={idx} question={question} num={firstQnNum + idx}/>
            ))}
         </div>
      </section>
   );
}

function getPageBounds(pageNum: number, numQns: number) {
   return {
      firstQnNum: (pageNum - 1) * QNS_PER_PAGE + 1,
      lastQnNum: Math.min(pageNum * QNS_PER_PAGE, numQns),
   };
}

// the current page and its neighbours, or the closest pages to them at either end
function getLinkedPages(currPage: number, totalNumOfPages: number): number[] {
   const lastPossibleStart = Math.max(totalNumOfPages - MAX_PAGE_LINKS + 1, 1);
   const firstPage = Math.min(Math.max(currPage - 1, 1), lastPossibleStart);
   const lastPage = Math.min(firstPage + MAX_PAGE_LINKS - 1, totalNumOfPages);

   return range(firstPage, lastPage + 1);
}
