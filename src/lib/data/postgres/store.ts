import { and, desc, DrizzleQueryError, eq, getTableColumns, gt, inArray, sql } from "drizzle-orm";
import mapValues from "lodash/mapValues";
import { QUESTION_COLLECTIONS } from "@/constants/collections";
import type {
   Collections,
   MockTestUserDat,
   MTDataType,
   QnCollectionUserDat,
   QuestionCategories,
   UserAuthDocument,
   UserInviteDocument,
   UserProfileDocument,
} from "@/definitions";
import type { DataStore } from "../types";
import { db } from "./db";
import {
   clozes,
   invites,
   mcqQuestions,
   mockTestQuestions,
   mockTests,
   questionCategories,
   userClozeAttempts,
   userMcqStats,
   userMockTestAttempts,
   users,
} from "./schema";

const { category: _category, ...QUESTION_COLUMNS } = getTableColumns(mcqQuestions);

const WITH_PROGRESS = {
   mcqStats: { orderBy: userMcqStats.qnNum },
   categoryTotals: true,
   clozeAttempts: { orderBy: userClozeAttempts.clozeNum },
   mockTestAttempts: { orderBy: userMockTestAttempts.mockTestNumber },
} as const;

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];
type UserRow = typeof users.$inferSelect;
type UserRowWithProgress = NonNullable<Awaited<ReturnType<typeof findUserWithProgress>>>;

export const postgresStore: DataStore = withoutQueryDetailsInErrors({
   // ===== users =====

   async findUserAuth(email) {
      const [user] = await db.select().from(users).where(eq(users.email, email));
      return user ? toUserAuth(user) : null;
   },

   async findUserAuthByResetToken(psdResetToken) {
      const [user] = await db.select().from(users).where(eq(users.psdResetToken, psdResetToken));
      return user ? toUserAuth(user) : null;
   },

   async findUserProfile(email) {
      const user = await findUserWithProgress(email);
      return user ? toUserProfile(user) : null;
   },

   async findAllUsers() {
      const rows = await db.query.users.findMany({ with: WITH_PROGRESS, orderBy: users.id });
      return rows.map(user => ({ auth: toUserAuth(user), profile: toUserProfile(user) }));
   },

   async registerUser({ dateCreated, psdResetTokenExpiry, ...userAuth }, inviteToken) {
      return db.transaction(async tx => {
         const isInvite = and(eq(invites.email, userAuth.email), eq(invites.token, inviteToken));
         const { rowCount } = await tx.delete(invites).where(isInvite);
         if (!rowCount) return false;

         await tx.insert(users).values({
            ...userAuth,
            psdResetTokenExpiry: psdResetTokenExpiry === null ? null : new Date(psdResetTokenExpiry),
            createdAt: new Date(dateCreated),
         });

         return true;
      });
   },

   async setUserSuspended(email, isSuspended) {
      const { rowCount } = await db.update(users).set({ isSuspended }).where(eq(users.email, email));
      return hasChanged(rowCount);
   },

   async setPasswordResetToken(email, psdResetToken, psdResetTokenExpiry) {
      const { rowCount } = await db
         .update(users)
         .set({ psdResetToken, psdResetTokenExpiry: new Date(psdResetTokenExpiry) })
         .where(eq(users.email, email));

      return hasChanged(rowCount);
   },

   async resetPassword(psdResetToken, passwordHash) {
      const { rowCount } = await db
         .update(users)
         .set({ passwordHash, psdResetToken: null, psdResetTokenExpiry: null })
         .where(eq(users.psdResetToken, psdResetToken));

      return hasChanged(rowCount);
   },

   async deleteUser(email) {
      const { rowCount } = await db.delete(users).where(eq(users.email, email));
      return hasChanged(rowCount);
   },

   // ===== invites =====

   async findInvite(email) {
      const [invite] = await db.select().from(invites).where(eq(invites.email, email));
      return invite ? toUserInvite(invite) : null;
   },

   async findAllInvites() {
      const rows = await db.select().from(invites).orderBy(invites.createdAt);
      return rows.map(toUserInvite);
   },

   async createInvite({ email, token, dateCreated }) {
      await db.insert(invites).values({ email, token, createdAt: new Date(dateCreated) });
   },

   async deleteInvite(email) {
      const { rowCount } = await db.delete(invites).where(eq(invites.email, email));
      return hasChanged(rowCount);
   },

   // ===== attempts =====

   async saveQuestionAttempt({ email, collection, qnNum, isCorrect, isRandomSet, points }) {
      return db.transaction(async tx => {
         const userId = await addToScore(tx, email, points);
         if (userId === null) return false;

         const numWrong = isCorrect ? 0 : 1;

         await tx
            .insert(userMcqStats)
            .values({
               userId,
               category: collection,
               qnNum,
               numAttempted: 1,
               numWrong,
               lastAttemptedAt: new Date(),
               doneInRandomRound: isRandomSet,
            })
            .onConflictDoUpdate({
               target: [userMcqStats.userId, userMcqStats.category, userMcqStats.qnNum],
               set: {
                  numAttempted: sql`${userMcqStats.numAttempted} + 1`,
                  numWrong: sql`${userMcqStats.numWrong} + ${numWrong}`,
                  lastAttemptedAt: sql`excluded.last_attempted_at`,
                  doneInRandomRound: sql`${userMcqStats.doneInRandomRound} or ${isRandomSet}`,
               },
            });

         return true;
      });
   },

   async restartRandomRoundIfComplete(email, collection) {
      const [user] = await db.select({ id: users.id }).from(users).where(eq(users.email, email));
      if (!user) return;

      const isDoneInRound = and(
         eq(userMcqStats.userId, user.id),
         eq(userMcqStats.category, collection),
         userMcqStats.doneInRandomRound
      );
      const numDone = db.$count(userMcqStats, isDoneInRound);
      const totalNumQns = db.$count(mcqQuestions, eq(mcqQuestions.category, collection));

      await db
         .update(userMcqStats)
         .set({ doneInRandomRound: false })
         .where(and(isDoneInRound, sql`${numDone} >= ${totalNumQns}`));
   },

   async findQnNumsToRedo(email, collection, maxNumQns) {
      // adding 1 wrong and 1 correct answer stops a single attempt from counting too much:
      // 9 wrong out of 10 (83%) comes before 1 wrong out of 1 (67%)
      const chanceOfWrong = sql`(${userMcqStats.numWrong} + 1.0) / (${userMcqStats.numAttempted} + 2)`;

      const rows = await db
         .select({ qnNum: userMcqStats.qnNum })
         .from(userMcqStats)
         .innerJoin(users, eq(users.id, userMcqStats.userId))
         .where(and(
            eq(users.email, email),
            eq(userMcqStats.category, collection),
            gt(userMcqStats.numWrong, 0)
         ))
         // ties go to the question that was not seen for the longest
         .orderBy(desc(chanceOfWrong), sql`${userMcqStats.lastAttemptedAt} nulls first`, userMcqStats.qnNum)
         .limit(maxNumQns);

      return rows.map(({ qnNum }) => qnNum);
   },

   async saveClozeAttempt({ email, clozeNum, correctBlankIdxs, points }) {
      return db.transaction(async tx => {
         const userId = await addToScore(tx, email, points);
         if (userId === null) return false;

         await tx
            .insert(userClozeAttempts)
            .values({ userId, clozeNum, correctBlankIdxs })
            .onConflictDoUpdate({
               target: [userClozeAttempts.userId, userClozeAttempts.clozeNum],
               set: { correctBlankIdxs },
            });

         return true;
      });
   },

   async deleteClozeAttempt(email, clozeNum) {
      const [user] = await db.select({ id: users.id }).from(users).where(eq(users.email, email));
      if (!user) return false;

      await db
         .delete(userClozeAttempts)
         .where(and(eq(userClozeAttempts.userId, user.id), eq(userClozeAttempts.clozeNum, clozeNum)));

      return true;
   },

   async saveMockTestAttempt({ email, attempt, points }) {
      return db.transaction(async tx => {
         const userId = await addToScore(tx, email, points);
         if (userId === null) return false;

         const details = {
            score: attempt.score,
            attemptedAt: attempt.dateAttempted ?? null,
            wrongQuestions: attempt.wrongQuestions,
            clozeAnswers: attempt.clozeData,
         };

         await tx
            .insert(userMockTestAttempts)
            .values({ userId, mockTestNumber: attempt.mockTestNumber, ...details })
            .onConflictDoUpdate({
               target: [userMockTestAttempts.userId, userMockTestAttempts.mockTestNumber],
               set: details,
            });

         return true;
      });
   },

   async deleteMockTestAttempt(email, mockTestNumber) {
      const [user] = await db.select({ id: users.id }).from(users).where(eq(users.email, email));
      if (!user) return false;

      await db.delete(userMockTestAttempts).where(and(
         eq(userMockTestAttempts.userId, user.id),
         eq(userMockTestAttempts.mockTestNumber, mockTestNumber)
      ));

      return true;
   },

   // ===== questions, clozes and mock tests =====

   async findQuestionCategories() {
      const rows = await db.select().from(questionCategories);
      const categories = Object.fromEntries(
         rows.map(({ name, displayName, setSize }) => [name, { displayName, setSize }])
      ) as QuestionCategories;

      const missing = QUESTION_COLLECTIONS.filter(collection => !categories[collection]);
      if (missing.length > 0) throw new Error(`Missing question categories: ${missing.join(", ")}`);

      return categories;
   },

   async findQuestions(collection, qnNums) {
      return db
         .select(QUESTION_COLUMNS)
         .from(mcqQuestions)
         .where(and(eq(mcqQuestions.category, collection), inArray(mcqQuestions.qnNum, qnNums)))
         .orderBy(mcqQuestions.qnNum);
   },

   async countQuestions(collection) {
      return db.$count(mcqQuestions, eq(mcqQuestions.category, collection));
   },

   async findCloze(qnNum) {
      const [cloze] = await db.select().from(clozes).where(eq(clozes.qnNum, qnNum));
      return cloze ?? null;
   },

   async findAllClozes() {
      return db.select().from(clozes).orderBy(clozes.qnNum);
   },

   async countClozes() {
      return db.$count(clozes);
   },

   async findMockTest(mockTestNumber) {
      const mockTest = await db.query.mockTests.findFirst({
         where: eq(mockTests.mockTestNumber, mockTestNumber),
         with: { questions: { orderBy: mockTestQuestions.position } },
      });
      if (!mockTest) return null;

      const qnNums: MTDataType["qnNums"] = {};
      for (const { category, qnNum } of mockTest.questions) {
         (qnNums[category] ??= []).push(qnNum);
      }

      return { mockTestNumber, qnNums, clozePassage: mockTest.clozeNum };
   },

   async countMockTests() {
      return db.$count(mockTests);
   },
});

// the messages of Drizzle's errors have the whole query and its values, such as password hashes,
// and the messages of errors can be shown to the user
function withoutQueryDetailsInErrors(store: DataStore): DataStore {
   const callMethod = async (method: (...args: never[]) => Promise<unknown>, args: never[]) => {
      try {
         return await method(...args);
      } catch (error) {
         if (!(error instanceof DrizzleQueryError)) throw error;
         // eslint-disable-next-line preserve-caught-error -- keeps Postgres's error, but not the query
         throw new Error("Database query failed", { cause: error.cause });
      }
   };

   return mapValues(store, method => (...args: never[]) => callMethod(method, args)) as DataStore;
}

const hasChanged = (rowCount: number | null) => rowCount !== null && rowCount > 0;

function findUserWithProgress(email: string) {
   return db.query.users.findFirst({ where: eq(users.email, email), with: WITH_PROGRESS });
}

// returns the id of the user, or null if there is no such user.
// it also locks the user's row, so that simultaneous answers are saved one after another
async function addToScore(tx: Transaction, email: string, points: number): Promise<number | null> {
   const [user] = await tx
      .update(users)
      .set({ score: sql`${users.score} + ${points}` })
      .where(eq(users.email, email))
      .returning({ id: users.id });

   return user?.id ?? null;
}

// ===== conversions from rows to the types that the pages use =====

function toUserAuth(user: UserRow): UserAuthDocument {
   return {
      email: user.email,
      passwordHash: user.passwordHash,
      role: user.role,
      psdResetToken: user.psdResetToken,
      psdResetTokenExpiry: user.psdResetTokenExpiry?.toISOString() ?? null,
      dateCreated: user.createdAt.toISOString(),
      isSuspended: user.isSuspended,
   };
}

function toUserProfile(user: UserRowWithProgress): UserProfileDocument {
   return {
      email: user.email,
      qnData: toQnData(user),
      clozeData: user.clozeAttempts.map(({ clozeNum, correctBlankIdxs }) => ({
         qnNum: clozeNum,
         correctAns: correctBlankIdxs,
      })),
      mockTestData: user.mockTestAttempts.map(toMockTestUserDat),
      score: user.score,
      dateCreated: user.createdAt.toISOString(),
   };
}

function toQnData({ mcqStats, categoryTotals }: UserRowWithProgress): UserProfileDocument["qnData"] {
   const qnData = Object.fromEntries(
      QUESTION_COLLECTIONS.map((collection): [Collections, QnCollectionUserDat] => [
         collection,
         { numQnsAttempted: 0, numWrongAttempts: 0, wrongQnNums: [], randomDoneQnNums: [] },
      ])
   ) as UserProfileDocument["qnData"];

   for (const { category, untrackedAttempts } of categoryTotals) {
      qnData[category].numQnsAttempted += untrackedAttempts;
   }

   for (const { category, qnNum, numAttempted, numWrong, doneInRandomRound } of mcqStats) {
      qnData[category].numQnsAttempted += numAttempted;
      qnData[category].numWrongAttempts += numWrong;
      if (numWrong > 0) qnData[category].wrongQnNums.push(qnNum);
      if (doneInRandomRound) qnData[category].randomDoneQnNums.push(qnNum);
   }

   return qnData;
}

function toMockTestUserDat(
   attempt: UserRowWithProgress["mockTestAttempts"][number]
): MockTestUserDat {
   return {
      mockTestNumber: attempt.mockTestNumber,
      score: attempt.score,
      ...(attempt.attemptedAt && { dateAttempted: attempt.attemptedAt }),
      wrongQuestions: attempt.wrongQuestions,
      clozeData: attempt.clozeAnswers,
   };
}

function toUserInvite({ email, token, createdAt }: typeof invites.$inferSelect): UserInviteDocument {
   return { email, token, dateCreated: createdAt.toISOString() };
}
