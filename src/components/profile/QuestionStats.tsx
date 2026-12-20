"use client";

import sumBy from "lodash/sumBy";
import Link from "next/link";
import Table from "react-bootstrap/Table";
import { QUESTION_COLLECTIONS } from "@/constants/collections";
import { redoQuestionsPath, smartRedoPath, wrongQuestionsPath } from "@/constants/routes";
import type { Collections, QuestionCategories, UserProfileDocument } from "@/definitions";
import { toPercent } from "@/lib/utils/numbers";

type CollectionStats = {
   collection: Collections;
   numAttempted: number;
   numWrong: number;
};

export default function QuestionStats({ qnData, categories }: {
   qnData: UserProfileDocument["qnData"];
   categories: QuestionCategories;
}) {
   const attemptedCollections = getAttemptedCollections(qnData);

   if (attemptedCollections.length === 0) {
      return <p>You have not attempted any MCQ questions yet!</p>;
   }

   const totalAttempted = sumBy(attemptedCollections, "numAttempted");
   const totalCorrect = totalAttempted - sumBy(attemptedCollections, "numWrong");

   return (
      <Table striped responsive>
         <thead>
            <tr>
               <th>Category</th>
               <th>No. Correct</th>
               <th>No. Attempted</th>
               <th>View Incorrect</th>
               <th>Redo Incorrect</th>
            </tr>
         </thead>
         <tbody>
            {attemptedCollections.map(stats => (
               <CollectionRow
                  key={stats.collection}
                  stats={stats}
                  displayName={categories[stats.collection].displayName}
               />
            ))}
            <tr>
               <td colSpan={5} className="text-center">
                  Overall score:&nbsp;
                  <strong>
                     {totalCorrect} / {totalAttempted} ({toPercent(totalCorrect, totalAttempted)}%)
                  </strong>
               </td>
            </tr>
         </tbody>
      </Table>
   );
}

function getAttemptedCollections(qnData: UserProfileDocument["qnData"]): CollectionStats[] {
   return QUESTION_COLLECTIONS
      .map(collection => ({
         collection,
         numAttempted: qnData[collection].numQnsAttempted,
         numWrong: qnData[collection].numWrongAttempts,
      }))
      .filter(({ numAttempted }) => numAttempted > 0);
}

function CollectionRow({ stats: { collection, numAttempted, numWrong }, displayName }: {
   stats: CollectionStats;
   displayName: string;
}) {
   return (
      <tr>
         <td>{displayName}</td>
         <td className="text-center">{numAttempted - numWrong}</td>
         <td className="text-center">{numAttempted}</td>
         {numWrong > 0
            ? <WrongQuestionLinks collection={collection}/>
            : <td colSpan={2} className="text-muted text-center fst-italic">No incorrect questions</td>
         }
      </tr>
   );
}

function WrongQuestionLinks({ collection }: { collection: Collections }) {
   return (
      <>
         <td className="text-center">
            <Link href={wrongQuestionsPath(collection)} className="fw-bold btn btn-primary btn-sm px-3">
               View
            </Link>
         </td>
         <td>
            <div className="d-flex flex-wrap justify-content-center gap-2">
               <Link href={redoQuestionsPath(collection)} className="fw-bold btn btn-secondary btn-sm px-3">
                  Redo
               </Link>
               <Link href={smartRedoPath(collection)} className="fw-bold btn btn-warning btn-sm px-3">
                  Smart Redo
               </Link>
            </div>
         </td>
      </>
   );
}
