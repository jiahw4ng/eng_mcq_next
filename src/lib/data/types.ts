import type {
   Cloze,
   Collections,
   MockTestUserDat,
   MTDataType,
   Question,
   QuestionCategories,
   UserAuthDocument,
   UserInviteDocument,
   UserProfileDocument,
   UserWithProfile,
} from "@/definitions";

export type QuestionAttempt = {
   email: string;
   collection: Collections;
   qnNum: number;
   isCorrect: boolean;
   isRandomSet: boolean;
   points: number;
};

export type ClozeAttempt = {
   email: string;
   clozeNum: number;
   correctBlankIdxs: number[];
   points: number;
};

export type MockTestAttempt = {
   email: string;
   attempt: MockTestUserDat;
   points: number;
};

// every read and write that the app does
// - reads return null if there is no such item
// - updates and deletes return whether there was an item to change
export type DataStore = {
   // ===== users =====
   findUserAuth(email: string): Promise<UserAuthDocument | null>;
   findUserAuthByResetToken(psdResetToken: string): Promise<UserAuthDocument | null>;
   findUserProfile(email: string): Promise<UserProfileDocument | null>;
   findAllUsers(): Promise<UserWithProfile[]>;
   // also uses up the invite. Returns false if there is no such invite
   registerUser(userAuth: UserAuthDocument, inviteToken: string): Promise<boolean>;
   setUserSuspended(email: string, isSuspended: boolean): Promise<boolean>;
   setPasswordResetToken(email: string, psdResetToken: string, psdResetTokenExpiry: string): Promise<boolean>;
   // also uses up the reset token
   resetPassword(psdResetToken: string, passwordHash: string): Promise<boolean>;
   deleteUser(email: string): Promise<boolean>;

   // ===== invites =====
   findInvite(email: string): Promise<UserInviteDocument | null>;
   findAllInvites(): Promise<UserInviteDocument[]>;
   createInvite(invite: UserInviteDocument): Promise<void>;
   deleteInvite(email: string): Promise<boolean>;

   // ===== attempts =====
   saveQuestionAttempt(attempt: QuestionAttempt): Promise<boolean>;
   // lets random sets pick from every question again, once the user has done all of them
   restartRandomRoundIfComplete(email: string, collection: Collections): Promise<void>;
   // questions answered wrongly before, starting from the most likely to be answered wrongly again
   findQnNumsToRedo(email: string, collection: Collections, maxNumQns: number): Promise<number[]>;
   saveClozeAttempt(attempt: ClozeAttempt): Promise<boolean>;
   deleteClozeAttempt(email: string, clozeNum: number): Promise<boolean>;
   saveMockTestAttempt(attempt: MockTestAttempt): Promise<boolean>;
   deleteMockTestAttempt(email: string, mockTestNumber: number): Promise<boolean>;

   // ===== questions, clozes and mock tests =====
   findQuestionCategories(): Promise<QuestionCategories>;
   findQuestions(collection: Collections, qnNums: number[]): Promise<Question[]>;
   countQuestions(collection: Collections): Promise<number>;
   findCloze(qnNum: number): Promise<Cloze | null>;
   findAllClozes(): Promise<Cloze[]>;
   countClozes(): Promise<number>;
   findMockTest(mockTestNumber: number): Promise<MTDataType | null>;
   countMockTests(): Promise<number>;
};
