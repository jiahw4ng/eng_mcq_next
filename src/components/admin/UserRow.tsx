"use client";

import sortBy from "lodash/sortBy";
import { DateTime } from "luxon";
import Button from "react-bootstrap/Button";
import { USER_ROLE } from "@/constants/auth";
import { QUESTION_COLLECTIONS } from "@/constants/collections";
import { CLOZE_NUM_BLANKS, MOCK_TEST_MAX_SCORE } from "@/constants/quiz";
import type {
   ClozeUserDat,
   MockTestUserDat,
   QuestionCategories,
   UserProfileDocument,
   UserWithProfile,
} from "@/definitions";
import { setUserSuspended } from "@/lib/data/admin-server-actions";
import { toastActionResult } from "@/lib/utils/toastActionResult";

export default function UserRow({ rowNum, user: { auth, profile }, categories, onDelete }: {
   rowNum: number;
   user: UserWithProfile;
   categories: QuestionCategories;
   onDelete: (email: string) => void;
}) {
   const { email, passwordHash, role, dateCreated, isSuspended } = auth;
   const { qnData, clozeData, mockTestData, score } = profile;

   return (
      <tr>
         <td>{rowNum}</td>
         <td>{email}</td>
         <td>{previewHash(passwordHash)}</td>
         <td>
            <span className={role === USER_ROLE.admin ? "text-primary fw-bold" : ""}>{role}</span>
         </td>
         <td>{DateTime.fromISO(dateCreated).toISODate()}</td>
         <td><QuestionScores qnData={qnData} categories={categories}/></td>
         <td><ClozeScores clozeData={clozeData}/></td>
         <td><MockTestScores mockTestData={mockTestData}/></td>
         <td>{score}</td>
         <td><SuspensionStatus email={email} isSuspended={isSuspended}/></td>
         <td>
            <Button variant="danger" size="sm" onClick={() => onDelete(email)}>Delete User</Button>
         </td>
      </tr>
   );
}

// skips the algorithm and number of salt rounds, eg. "$2a$12$"
function previewHash(passwordHash: string): string {
   const prefixLength = 7;
   const previewLength = 18;

   return `${passwordHash.slice(prefixLength, prefixLength + previewLength)}...`;
}

function QuestionScores({ qnData, categories }: {
   qnData: UserProfileDocument["qnData"];
   categories: QuestionCategories;
}) {
   return QUESTION_COLLECTIONS.map(collection => {
      const { numQnsAttempted, numWrongAttempts } = qnData[collection];
      const numCorrect = numQnsAttempted - numWrongAttempts;

      return (
         <div key={collection}>
            {`${categories[collection].displayName}: ${numCorrect} / ${numQnsAttempted}`}
         </div>
      );
   });
}

function ClozeScores({ clozeData }: { clozeData: ClozeUserDat[] }) {
   return sortBy(clozeData, "qnNum").map(({ qnNum, correctAns }) => (
      <div key={qnNum}>{`Cloze ${qnNum}: ${correctAns.length} / ${CLOZE_NUM_BLANKS}`}</div>
   ));
}

function MockTestScores({ mockTestData }: { mockTestData: MockTestUserDat[] }) {
   return sortBy(mockTestData, "mockTestNumber").map(({ mockTestNumber, score, dateAttempted }) => (
      <div key={mockTestNumber}>
         {`Mock Test ${mockTestNumber}: ${score} / ${MOCK_TEST_MAX_SCORE}`}
         {dateAttempted && ` (${dateAttempted.toLocaleDateString()})`}
      </div>
   ));
}

function SuspensionStatus({ email, isSuspended }: { email: string; isSuspended: boolean }) {
   const toggleSuspended = () =>
      toastActionResult(
         setUserSuspended(email, !isSuspended),
         `User ${isSuspended ? "unsuspended" : "suspended"} successfully`
      );

   return (
      <>
         <span className={isSuspended ? "text-danger fw-bold" : ""}>{isSuspended ? "Yes" : "No"}</span>
         <Button
            variant={isSuspended ? "success" : "warning"}
            size="sm"
            className="ms-3"
            onClick={toggleSuspended}
         >
            {isSuspended ? "Unsuspend User" : "Suspend User"}
         </Button>
      </>
   );
}
