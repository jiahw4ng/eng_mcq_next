// Loads everything from MongoDB and Postgres the way the app does, and reports any difference.
// It changes nothing.

import isEqual from "lodash/isEqual";
import sortBy from "lodash/sortBy";
import { QUESTION_COLLECTIONS } from "@/constants/collections";
import type { MTDataType, UserWithProfile } from "@/definitions";
import mongoClient from "@/lib/data/mongo/db";
import { mongoStore } from "@/lib/data/mongo/store";
import { db, pool } from "@/lib/data/postgres/db";
import { questionCategories } from "@/lib/data/postgres/schema";
import { postgresStore } from "@/lib/data/postgres/store";
import type { DataStore } from "@/lib/data/types";
import { oneTo } from "@/lib/utils/numbers";

let numDifferences = 0;

function compare(name: string, mongoValue: unknown, postgresValue: unknown) {
   if (isEqual(mongoValue, postgresValue)) return;

   numDifferences++;
   console.error(`DIFFERENT: ${name}`);
}

// the order of attempts does not matter, and Postgres keeps only the creation date of the login
function normaliseUser({ auth, profile }: UserWithProfile) {
   const { qnData, clozeData, mockTestData, dateCreated: _dateCreated, ...rest } = profile;

   return {
      auth,
      ...rest,
      qnData: QUESTION_COLLECTIONS.map(collection => ({
         collection,
         numQnsAttempted: qnData[collection].numQnsAttempted,
         wrongQnNums: sortBy(qnData[collection].wrongQnNums),
         randomDoneQnNums: sortBy(qnData[collection].randomDoneQnNums),
      })),
      clozeData: sortBy(clozeData, "qnNum"),
      mockTestData: sortBy(mockTestData, "mockTestNumber"),
   };
}

// isEqual ignores the order of keys, but the order of categories is the order of the sections
function normaliseMockTest(mockTest: MTDataType | null) {
   return mockTest && { ...mockTest, qnNums: Object.entries(mockTest.qnNums) };
}

async function main() {
   const fromBoth = <T>(load: (store: DataStore) => Promise<T>) =>
      Promise.all([load(mongoStore), load(postgresStore)]);

   const categories = (await db.select().from(questionCategories)).map(({ name }) => name);
   compare("question categories", sortBy(QUESTION_COLLECTIONS), sortBy(categories));

   for (const collection of QUESTION_COLLECTIONS) {
      const [mongoCount, postgresCount] = await fromBoth(store => store.countQuestions(collection));
      compare(`number of ${collection} questions`, mongoCount, postgresCount);

      const qnNums = oneTo(Math.max(mongoCount, postgresCount));
      const [mongoQns, postgresQns] = await fromBoth(store => store.findQuestions(collection, qnNums));
      compare(`${collection} questions`, sortBy(mongoQns, "qnNum"), postgresQns);
      console.log(`${collection}: compared ${mongoQns.length} questions`);
   }

   const [mongoClozes, postgresClozes] = await fromBoth(store => store.findAllClozes());
   compare("clozes", sortBy(mongoClozes, "qnNum"), postgresClozes);
   console.log(`compared ${mongoClozes.length} clozes`);

   const [numMongoTests, numPostgresTests] = await fromBoth(store => store.countMockTests());
   compare("number of mock tests", numMongoTests, numPostgresTests);
   for (const num of oneTo(numMongoTests)) {
      const [mongoTest, postgresTest] = await fromBoth(store => store.findMockTest(num));
      compare(`mock test ${num}`, normaliseMockTest(mongoTest), normaliseMockTest(postgresTest));
   }
   console.log(`compared ${numMongoTests} mock tests`);

   const [mongoInvites, postgresInvites] = await fromBoth(store => store.findAllInvites());
   compare("invites", sortBy(mongoInvites, "email"), sortBy(postgresInvites, "email"));
   console.log(`compared ${mongoInvites.length} invites`);

   const [mongoUsers, postgresUsers] = await fromBoth(store => store.findAllUsers());
   compare("number of users", mongoUsers.length, postgresUsers.length);
   for (const mongoUser of mongoUsers) {
      const { email } = mongoUser.auth;
      const postgresUser = postgresUsers.find(({ auth }) => auth.email === email);
      compare(`user ${email}`, normaliseUser(mongoUser), postgresUser && normaliseUser(postgresUser));
   }
   console.log(`compared ${mongoUsers.length} users`);

   console.log(numDifferences === 0 ? "No differences" : `${numDifferences} differences`);
   if (numDifferences > 0) process.exitCode = 1;
}

main()
   .catch(error => {
      console.error(error);
      process.exitCode = 1;
   })
   .finally(() => Promise.all([mongoClient.close(), pool.end()]));
