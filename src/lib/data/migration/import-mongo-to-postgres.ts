// Copies everything from MongoDB to Postgres. It only reads MongoDB.
//
//    yarn db:import             stops if Postgres already has users
//    yarn db:import --replace   deletes everything in Postgres first, including answers saved there
//
// It is a single transaction, so if it fails, Postgres is left as it was.

import { DrizzleQueryError, getTableName, sql } from "drizzle-orm";
import chunk from "lodash/chunk";
import { z } from "zod";
import { QUESTION_COLLECTIONS } from "@/constants/collections";
import type { Collections, MTDataType, UserWithProfile } from "@/definitions";
import {
   getClozeCollection,
   getMockTestCollection,
   getQuestionCollection,
   getUserCollections,
   WITHOUT_ID,
} from "@/lib/data/mongo/collections";
import mongoClient from "@/lib/data/mongo/db";
import { mongoStore } from "@/lib/data/mongo/store";
import { parseDocument } from "@/lib/data/parseDocument";
import { db, pool } from "@/lib/data/postgres/db";
import * as tables from "@/lib/data/postgres/schema";
import { ClozeSchema, MTDataSchema, QuestionSchema } from "@/lib/zod/qns-cloze-schemas";

// Postgres allows 65,535 values per query
const ROWS_PER_INSERT = 1000;

const ALL_TABLES = [
   tables.mcqQuestions,
   tables.clozes,
   tables.mockTests,
   tables.mockTestQuestions,
   tables.users,
   tables.invites,
   tables.userMcqStats,
   tables.userCategoryTotals,
   tables.userClozeAttempts,
   tables.userMockTestAttempts,
];

type MongoData = Awaited<ReturnType<typeof readMongo>>;
type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

async function main() {
   const shouldReplace = process.argv.includes("--replace");

   const data = await readMongo();

   const problems = findProblems(data);
   if (problems.length > 0) throw new Error(`Nothing was imported:\n- ${problems.join("\n- ")}`);

   await db.transaction(async tx => {
      const numUsers = await tx.$count(tables.users);
      if (numUsers > 0 && !shouldReplace) {
         throw new Error(`Postgres already has ${numUsers} users. Use --replace to delete everything there first.`);
      }

      await tx.execute(sql`truncate ${sql.join(ALL_TABLES, sql`, `)} restart identity`);
      await writePostgres(tx, data);
   });

   for (const table of ALL_TABLES) {
      console.log(`${getTableName(table)}: ${await db.$count(table)} rows`);
   }
}

async function readMongo() {
   const questions = [];
   for (const category of QUESTION_COLLECTIONS) {
      const collection = await getQuestionCollection(category);
      const documents = await collection.find({}, WITHOUT_ID).toArray();
      const parsed = parseDocument(z.array(QuestionSchema), documents);

      questions.push(...parsed.map(question => ({ ...question, category })));
   }

   const clozeDocuments = await (await getClozeCollection()).find({}, WITHOUT_ID).toArray();
   const mockTestDocuments = await (await getMockTestCollection()).find({}, WITHOUT_ID).toArray();

   // findAllUsers goes through the login documents, so it does not notice these
   const { userAuths, userProfiles } = await getUserCollections();
   const authEmails = (await userAuths.find().toArray()).map(({ email }) => email);
   const profilesWithoutLogin = await userProfiles.find({ email: { $nin: authEmails } }).toArray();

   return {
      questions,
      clozes: parseDocument(z.array(ClozeSchema), clozeDocuments),
      mockTests: parseDocument(z.array(MTDataSchema), mockTestDocuments),
      users: await mongoStore.findAllUsers(),
      invites: await mongoStore.findAllInvites(),
      emailsWithoutLogin: profilesWithoutLogin.map(({ email }) => email),
   };
}

// ===== duplicates, and references to things that do not exist =====

const questionKey = (category: Collections, qnNum: number) => `${category} Q${qnNum}`;

function findProblems({ questions, clozes, mockTests, users, invites, emailsWithoutLogin }: MongoData) {
   const questionKeys = questions.map(({ category, qnNum }) => questionKey(category, qnNum));
   const clozeNums = clozes.map(({ qnNum }) => qnNum);
   const mockTestNums = mockTests.map(({ mockTestNumber }) => mockTestNumber);

   const existingQuestions = new Set(questionKeys);

   const problems = [
      ...duplicates(questionKeys).map(key => `duplicate question: ${key}`),
      ...duplicates(clozeNums).map(num => `duplicate cloze: ${num}`),
      ...duplicates(mockTestNums).map(num => `duplicate mock test: ${num}`),
      ...duplicates(users.map(({ auth }) => auth.email)).map(email => `duplicate user: ${email}`),
      ...duplicates(invites.map(({ email }) => email)).map(email => `duplicate invite: ${email}`),
      ...emailsWithoutLogin.map(email => `profile without a login: ${email}`),
   ];

   for (const { mockTestNumber, qnNums, clozePassage } of mockTests) {
      const keys = toMockTestQuestions(qnNums).map(({ category, qnNum }) => questionKey(category, qnNum));

      problems.push(
         ...duplicates(keys).map(key => `mock test ${mockTestNumber} has a duplicate question: ${key}`),
         ...keys
            .filter(key => !existingQuestions.has(key))
            .map(key => `mock test ${mockTestNumber} has a missing question: ${key}`)
      );
      if (!clozeNums.includes(clozePassage)) {
         problems.push(`mock test ${mockTestNumber} has a missing cloze: ${clozePassage}`);
      }
   }

   for (const { profile } of users) {
      const { email, clozeData, mockTestData } = profile;

      const answeredClozes = clozeData.map(({ qnNum }) => qnNum);
      const answeredMockTests = mockTestData.map(({ mockTestNumber }) => mockTestNumber);

      problems.push(
         ...toMcqStats(profile)
            .map(({ category, qnNum }) => questionKey(category, qnNum))
            .filter(key => !existingQuestions.has(key))
            .map(key => `${email} answered a missing question: ${key}`),
         ...toCategoryTotals(profile)
            .filter(({ untrackedAttempts }) => untrackedAttempts < 0)
            .map(({ category }) => `${email} has more answered questions than attempts: ${category}`),
         ...answeredClozes
            .filter(num => !clozeNums.includes(num))
            .map(num => `${email} answered a missing cloze: ${num}`),
         ...answeredMockTests
            .filter(num => !mockTestNums.includes(num))
            .map(num => `${email} answered a missing mock test: ${num}`),
         ...duplicates(answeredClozes).map(num => `${email} has 2 attempts of cloze ${num}`),
         ...duplicates(answeredMockTests).map(num => `${email} has 2 attempts of mock test ${num}`)
      );
   }

   return problems;
}

function duplicates<T>(values: T[]): T[] {
   return values.filter((value, idx) => values.indexOf(value) !== idx);
}

// ===== conversions from MongoDB documents to rows =====

// the order of the categories is the order of the sections in the mock test
function toMockTestQuestions(qnNums: MTDataType["qnNums"]) {
   const entries = Object.entries(qnNums) as [Collections, number[]][];

   return entries
      .flatMap(([category, nums]) => nums.map(qnNum => ({ category, qnNum })))
      .map((question, idx) => ({ ...question, position: idx + 1 }));
}

// MongoDB did not count the attempts of each question, so every known question starts with 1
function toMcqStats({ qnData }: UserWithProfile["profile"]) {
   return QUESTION_COLLECTIONS.flatMap(category => {
      const wrongQnNums = new Set(qnData[category].wrongQnNums);
      const randomDoneQnNums = new Set(qnData[category].randomDoneQnNums);

      return [...new Set([...wrongQnNums, ...randomDoneQnNums])].map(qnNum => ({
         category,
         qnNum,
         numAttempted: 1,
         numWrong: wrongQnNums.has(qnNum) ? 1 : 0,
         lastAttemptedAt: null,
         doneInRandomRound: randomDoneQnNums.has(qnNum),
      }));
   });
}

// the rest of the attempts, so that the total of each category stays the same
function toCategoryTotals(profile: UserWithProfile["profile"]) {
   const mcqStats = toMcqStats(profile);

   return QUESTION_COLLECTIONS.map(category => ({
      category,
      untrackedAttempts:
         profile.qnData[category].numQnsAttempted
         - mcqStats.filter(stats => stats.category === category).length,
   })).filter(({ untrackedAttempts }) => untrackedAttempts !== 0);
}

// ===== writing =====

async function writePostgres(tx: Transaction, data: MongoData) {
   for (const rows of chunk(data.questions, ROWS_PER_INSERT)) {
      await tx.insert(tables.mcqQuestions).values(
         rows.map(({ type, ...question }) => ({ ...question, typeOfWordTested: type }))
      );
   }
   if (data.clozes.length > 0) await tx.insert(tables.clozes).values(data.clozes);
   if (data.mockTests.length > 0) {
      await tx.insert(tables.mockTests).values(
         data.mockTests.map(({ mockTestNumber, clozePassage }) => ({ mockTestNumber, clozeNum: clozePassage }))
      );
   }

   const mockTestQuestions = data.mockTests.flatMap(({ mockTestNumber, qnNums }) =>
      toMockTestQuestions(qnNums).map(question => ({ ...question, mockTestNumber }))
   );
   for (const rows of chunk(mockTestQuestions, ROWS_PER_INSERT)) {
      await tx.insert(tables.mockTestQuestions).values(rows);
   }

   if (data.invites.length > 0) {
      await tx.insert(tables.invites).values(
         data.invites.map(({ dateCreated, ...invite }) => ({ ...invite, createdAt: new Date(dateCreated) }))
      );
   }

   for (const user of data.users) await writeUser(tx, user);
}

async function writeUser(tx: Transaction, { auth, profile }: UserWithProfile) {
   const { dateCreated, psdResetTokenExpiry, ...userAuth } = auth;

   const [{ userId }] = await tx
      .insert(tables.users)
      .values({
         ...userAuth,
         psdResetTokenExpiry: psdResetTokenExpiry === null ? null : new Date(psdResetTokenExpiry),
         createdAt: new Date(dateCreated),
         score: profile.score,
      })
      .returning({ userId: tables.users.id });

   for (const rows of chunk(toMcqStats(profile), ROWS_PER_INSERT)) {
      await tx.insert(tables.userMcqStats).values(rows.map(row => ({ ...row, userId })));
   }

   const categoryTotals = toCategoryTotals(profile).map(row => ({ ...row, userId }));
   if (categoryTotals.length > 0) await tx.insert(tables.userCategoryTotals).values(categoryTotals);

   const clozeAttempts = profile.clozeData.map(({ qnNum, correctAns }) => ({
      userId,
      clozeNum: qnNum,
      correctBlankIdxs: correctAns,
   }));
   if (clozeAttempts.length > 0) await tx.insert(tables.userClozeAttempts).values(clozeAttempts);

   const mockTestAttempts = profile.mockTestData.map(attempt => ({
      userId,
      mockTestNumber: attempt.mockTestNumber,
      score: attempt.score,
      attemptedAt: attempt.dateAttempted ?? null,
      wrongQuestions: attempt.wrongQuestions,
      clozeAnswers: attempt.clozeData,
   }));
   if (mockTestAttempts.length > 0) await tx.insert(tables.userMockTestAttempts).values(mockTestAttempts);
}

main()
   .catch(error => {
      // Drizzle's message has the whole query and its values, so show Postgres's error instead
      const reason = error instanceof DrizzleQueryError ? error.cause : error;
      console.error(reason instanceof Error ? reason.message : reason);
      process.exitCode = 1;
   })
   .finally(() => Promise.all([mongoClient.close(), pool.end()]));
