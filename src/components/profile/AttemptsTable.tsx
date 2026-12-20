"use client";

import meanBy from "lodash/meanBy";
import sortBy from "lodash/sortBy";
import Link from "next/link";
import Table from "react-bootstrap/Table";
import { toPercent } from "@/lib/utils/numbers";

type Attempt = { num: number; score: number };

export default function AttemptsTable({ itemName, attempts, maxScore, getPath, emptyMessage }: {
   itemName: string;
   attempts: Attempt[];
   maxScore: number;
   getPath: (num: number) => string;
   emptyMessage: string;
}) {
   if (attempts.length === 0) return <p>{emptyMessage}</p>;

   const averageScore = meanBy(attempts, "score");

   return (
      <Table striped>
         <thead>
            <tr>
               <th>{itemName} No.</th>
               <th>Score</th>
               <th>View {itemName}</th>
            </tr>
         </thead>
         <tbody>
            {sortBy(attempts, "num").map(({ num, score }) => (
               <tr key={num}>
                  <td>{num}</td>
                  <td>{`${score} / ${maxScore}`}</td>
                  <td>
                     <Link href={getPath(num)} className="btn btn-primary btn-sm px-3 fw-bold">View</Link>
                  </td>
               </tr>
            ))}
            <tr>
               <td colSpan={3} className="text-center">
                  Average score:&nbsp;
                  <strong>
                     {averageScore.toFixed(1)} / {maxScore} ({toPercent(averageScore, maxScore)}%)
                  </strong>
               </td>
            </tr>
         </tbody>
      </Table>
   );
}
