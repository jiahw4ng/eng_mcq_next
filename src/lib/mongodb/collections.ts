import type {
   Collections,
   UserAuthDocument,
   UserInviteDocument,
   UserProfileDocument,
} from "@/definitions";
import client from "./db";

const DB_NAME = {
   users: "userDatas",
   questions: "questions",
   clozes: "clozes",
   mockTests: "mockTests",
} as const;

export const WITHOUT_ID = { projection: { _id: 0 } } as const;

async function getDb(name: (typeof DB_NAME)[keyof typeof DB_NAME]) {
   await client.connect();
   return client.db(name);
}

export async function getUserCollections() {
   const db = await getDb(DB_NAME.users);

   return {
      userAuths: db.collection<UserAuthDocument>("auth"),
      userProfiles: db.collection<UserProfileDocument>("profile"),
      invites: db.collection<UserInviteDocument>("unregistered"),
   };
}

export async function getQuestionCollection(collection: Collections) {
   const db = await getDb(DB_NAME.questions);
   return db.collection(collection);
}

export async function getClozeCollection() {
   const db = await getDb(DB_NAME.clozes);
   return db.collection("clozes");
}

export async function getMockTestCollection() {
   const db = await getDb(DB_NAME.mockTests);
   return db.collection("mockTestRandomNums");
}
