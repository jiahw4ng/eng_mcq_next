import type { USER_ROLE } from "@/constants/auth";
import type { Collections } from "./qnTypes/questionTypes";
import type { ValueOf } from "./utilTypes";

// example user AUTH document
// {
//    "email": "user@example.com",
//    "passwordHash": "<bcrypt hash>",
//    "role": "admin",
//    "psdResetToken": null,
//    "psdResetTokenExpiry": null,
//    "dateCreated": "2025-02-06T00:47:16.104Z",
//    "isSuspended": false
// }

// example user PROFILE document
// {
//    "email": "user@example.com",
//    "qnData": {
//      "gep": {
//        "numQnsAttempted": 0,
//        "numWrongAttempts": 0,
//        "wrongQnNums": [],
//        "randomDoneQnNums": []
//      } ... etc
//    },
//    "clozeData": [],
//    "mockTestData": [],
//    "score": 60,
//    "dateCreated": "2025-02-06T00:47:16.104Z"
// }

export type UserRole = ValueOf<typeof USER_ROLE>;

export type QnCollectionUserDat = {
   numQnsAttempted: number;
   // can be more than the length of wrongQnNums, as a question can be answered wrongly many times
   numWrongAttempts: number;
   wrongQnNums: number[];
   // questions answered in random sets, emptied once every question has been answered
   randomDoneQnNums: number[];
};

export type ClozeUserDat = {
   qnNum: number;
   // indexes of the blanks that were answered correctly
   correctAns: number[];
}

export type MockTestUserDat = {
   mockTestNumber: number;
   score: number;
   dateAttempted?: Date;
   wrongQuestions: { col: Collections, qnNum: number, userWrongAns: string }[];
   clozeData: {
      blankNum: number,
      ans: string,
      isCorrect: boolean
   }[];
}

export type UserAuthDocument = {
   email: string;
   passwordHash: string;
   role: UserRole;
   psdResetToken: string | null;
   psdResetTokenExpiry: string | null;
   dateCreated: string;
   isSuspended: boolean;
};

export type UserProfileDocument = {
   email: string;
   qnData: Record<Collections, QnCollectionUserDat>;
   clozeData: ClozeUserDat[];
   mockTestData: MockTestUserDat[];
   score: number;
   dateCreated: string;
};

export type UserWithProfile = {
   auth: UserAuthDocument;
   profile: UserProfileDocument;
};

export type UserInviteDocument = {
   email: string;
   token: string;
   dateCreated: string;
}

export type LoginFormFields = {
   email: string;
   password: string;
   rememberMe: boolean;
};
