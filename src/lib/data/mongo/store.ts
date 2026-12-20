import type { UpdateFilter } from "mongodb";
import { z } from "zod";
import type { UserProfileDocument, UserWithProfile } from "@/definitions";
import { ClozeSchema, MTDataSchema, QuestionSchema } from "../../zod/qns-cloze-schemas";
import { UserAuthDataSchema, UserInviteSchema, UserProfileDataSchema } from "../../zod/user-data-schemas";
import { parseDocument } from "../parseDocument";
import type { DataStore } from "../types";
import { newUserProfileDocument } from "../userDocuments";
import {
   getClozeCollection,
   getMockTestCollection,
   getQuestionCollection,
   getUserCollections,
   WITHOUT_ID,
} from "./collections";

export const mongoStore: DataStore = {
   // ===== users =====

   async findUserAuth(email) {
      const { userAuths } = await getUserCollections();
      const userAuth = await userAuths.findOne({ email }, WITHOUT_ID);

      return userAuth && parseDocument(UserAuthDataSchema, userAuth);
   },

   async findUserAuthByResetToken(psdResetToken) {
      const { userAuths } = await getUserCollections();
      const userAuth = await userAuths.findOne({ psdResetToken }, WITHOUT_ID);

      return userAuth && parseDocument(UserAuthDataSchema, userAuth);
   },

   async findUserProfile(email) {
      const { userProfiles } = await getUserCollections();
      const userProfile = await userProfiles.findOne({ email }, WITHOUT_ID);

      return userProfile && parseDocument(UserProfileDataSchema, userProfile);
   },

   async findAllUsers() {
      const { userAuths, userProfiles } = await getUserCollections();
      const authDocuments = await userAuths.find({}, WITHOUT_ID).toArray();
      const profileDocuments = await userProfiles.find({}, WITHOUT_ID).toArray();

      const auths = parseDocument(z.array(UserAuthDataSchema), authDocuments);
      const profiles = parseDocument(z.array(UserProfileDataSchema), profileDocuments);
      const profilesByEmail = new Map(profiles.map(profile => [profile.email, profile]));

      return auths.map((auth): UserWithProfile => {
         const profile = profilesByEmail.get(auth.email);
         if (!profile) throw new Error(`No corresponding profile document for user ${auth.email}`);

         return { auth, profile };
      });
   },

   async registerUser(userAuth, inviteToken) {
      const { email } = userAuth;
      const { userAuths, userProfiles, invites } = await getUserCollections();

      const invite = await invites.findOne({ email, token: inviteToken });
      if (!invite) return false;

      // copied, because insertOne adds an _id to the object it is given
      await userAuths.insertOne({ ...userAuth });
      await userProfiles.insertOne(newUserProfileDocument(email));
      await invites.deleteOne({ _id: invite._id });

      return true;
   },

   async setUserSuspended(email, isSuspended) {
      const { userAuths } = await getUserCollections();
      const { matchedCount } = await userAuths.updateOne({ email }, { $set: { isSuspended } });

      return matchedCount > 0;
   },

   async setPasswordResetToken(email, psdResetToken, psdResetTokenExpiry) {
      const { userAuths } = await getUserCollections();
      const { matchedCount } = await userAuths.updateOne(
         { email },
         { $set: { psdResetToken, psdResetTokenExpiry } }
      );

      return matchedCount > 0;
   },

   async resetPassword(psdResetToken, passwordHash) {
      const { userAuths } = await getUserCollections();
      const { matchedCount } = await userAuths.updateOne(
         { psdResetToken },
         { $set: { passwordHash, psdResetToken: null, psdResetTokenExpiry: null } }
      );

      return matchedCount > 0;
   },

   async deleteUser(email) {
      const { userAuths, userProfiles } = await getUserCollections();
      const { deletedCount } = await userAuths.deleteOne({ email });
      if (deletedCount === 0) return false;

      await userProfiles.deleteOne({ email });
      return true;
   },

   // ===== invites =====

   async findInvite(email) {
      const { invites } = await getUserCollections();
      const invite = await invites.findOne({ email }, WITHOUT_ID);

      return invite && parseDocument(UserInviteSchema, invite);
   },

   async findAllInvites() {
      const { invites } = await getUserCollections();
      const documents = await invites.find({}, WITHOUT_ID).toArray();

      return parseDocument(z.array(UserInviteSchema), documents);
   },

   async createInvite(invite) {
      const { invites } = await getUserCollections();
      await invites.insertOne({ ...invite });
   },

   async deleteInvite(email) {
      const { invites } = await getUserCollections();
      const { deletedCount } = await invites.deleteOne({ email });

      return deletedCount > 0;
   },

   // ===== attempts =====

   async saveQuestionAttempt({ email, collection, qnNum, isCorrect, isRandomSet, points }) {
      return updateUserProfile(email, {
         $inc: { [`qnData.${collection}.numQnsAttempted`]: 1, score: points },
         $addToSet: {
            ...(!isCorrect && { [`qnData.${collection}.wrongQnNums`]: qnNum }),
            ...(isRandomSet && { [`qnData.${collection}.randomDoneQnNums`]: qnNum }),
         },
      });
   },

   async restartRandomRoundIfComplete(email, collection) {
      const questions = await getQuestionCollection(collection);
      const totalNumQns = await questions.countDocuments();

      const doneQnNumsField = `qnData.${collection}.randomDoneQnNums`;
      const hasDoneEveryQn = { [`${doneQnNumsField}.${totalNumQns - 1}`]: { $exists: true } };

      const { userProfiles } = await getUserCollections();
      await userProfiles.updateOne({ email, ...hasDoneEveryQn }, { $set: { [doneQnNumsField]: [] } });
   },

   async saveClozeAttempt({ email, clozeNum, correctBlankIdxs, points }) {
      return updateUserProfile(email, {
         $addToSet: { clozeData: { qnNum: clozeNum, correctAns: correctBlankIdxs } },
         $inc: { score: points },
      });
   },

   async deleteClozeAttempt(email, clozeNum) {
      return updateUserProfile(email, { $pull: { clozeData: { qnNum: clozeNum } } });
   },

   async saveMockTestAttempt({ email, attempt, points }) {
      return updateUserProfile(email, {
         $addToSet: { mockTestData: attempt },
         $inc: { score: points },
      });
   },

   async deleteMockTestAttempt(email, mockTestNumber) {
      return updateUserProfile(email, { $pull: { mockTestData: { mockTestNumber } } });
   },

   // ===== questions, clozes and mock tests =====

   async findQuestions(collection, qnNums) {
      const questions = await getQuestionCollection(collection);
      const documents = await questions.find({ qnNum: { $in: qnNums } }, WITHOUT_ID).toArray();

      return parseDocument(z.array(QuestionSchema), documents);
   },

   async countQuestions(collection) {
      const questions = await getQuestionCollection(collection);
      return questions.countDocuments();
   },

   async findCloze(qnNum) {
      const clozes = await getClozeCollection();
      const cloze = await clozes.findOne({ qnNum }, WITHOUT_ID);

      return cloze && parseDocument(ClozeSchema, cloze);
   },

   async findAllClozes() {
      const clozes = await getClozeCollection();
      const documents = await clozes.find({}, WITHOUT_ID).toArray();

      return parseDocument(z.array(ClozeSchema), documents);
   },

   async countClozes() {
      const clozes = await getClozeCollection();
      return clozes.countDocuments();
   },

   async findMockTest(mockTestNumber) {
      const mockTests = await getMockTestCollection();
      const mockTest = await mockTests.findOne({ mockTestNumber }, WITHOUT_ID);

      return mockTest && parseDocument(MTDataSchema, mockTest);
   },

   async countMockTests() {
      const mockTests = await getMockTestCollection();
      return mockTests.countDocuments();
   },
};

async function updateUserProfile(
   email: string,
   update: UpdateFilter<UserProfileDocument>
): Promise<boolean> {
   const { userProfiles } = await getUserCollections();
   const { matchedCount } = await userProfiles.updateOne({ email }, update);

   return matchedCount > 0;
}
