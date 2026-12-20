import { randomBytes } from "crypto";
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
//        "wrongQnNums": []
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
   wrongQnNums: number[];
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

export const EMPTY_USER: UserProfileDocument = {
   email: "",
   qnData: {
      gep: { numQnsAttempted: 0, wrongQnNums: [] },
      phrasalVerbs: { numQnsAttempted: 0, wrongQnNums: [] },
      psleGrammar: { numQnsAttempted: 0, wrongQnNums: [] },
      pslePhrasesCloze: { numQnsAttempted: 0, wrongQnNums: [] },
      psleWordsCloze: { numQnsAttempted: 0, wrongQnNums: [] },
      psleWordsMcq: { numQnsAttempted: 0, wrongQnNums: [] },
      spelling: { numQnsAttempted: 0, wrongQnNums: [] },
      definition: { numQnsAttempted: 0, wrongQnNums: [] },
      demo: { numQnsAttempted: 0, wrongQnNums: [] },
      test: { numQnsAttempted: 0, wrongQnNums: [] },
   },
   clozeData: [],
   mockTestData: [],
   score: 0,
   dateCreated: ""
}

export const RESET_PROFILE_FIELDS_OBJ: Partial<UserProfileDocument> = {
   qnData: EMPTY_USER.qnData,
   clozeData: EMPTY_USER.clozeData,
   score: EMPTY_USER.score
}

export function newUserInvite({ email }: { email: string }): UserInviteDocument {
   return {
      email,
      token: randomBytes(50).toString("hex"),
      dateCreated: new Date().toISOString()
   }
}
