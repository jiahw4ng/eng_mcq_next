"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { ROUTES } from "@/constants/routes";
import type {
   ActionResult,
   UserAuthDocument,
   UserInviteDocument,
   UserProfileDocument,
   UserWithProfile,
} from "@/definitions";
import { requireAdminSession } from "../auth/guards";
import { UserAuthDataSchema, UserInviteSchema, UserProfileDataSchema } from "../zod/user-data-schemas";
import { getUserCollections, WITHOUT_ID } from "./mongo/collections";
import { parseDocument, runAction } from "./runAction";
import { newUserInvite } from "./userDocuments";

const USER_NOT_FOUND_MESSAGE = "User not found";

// ===== users =====

export async function fetchAllUsers(): Promise<ActionResult<UserWithProfile[]>> {
   return runAction({ failureMessage: "Unable to fetch all users" }, async () => {
      await requireAdminSession();

      const { userAuths, userProfiles } = await getUserCollections();
      const authDocuments = await userAuths.find({}, WITHOUT_ID).toArray();
      const profileDocuments = await userProfiles.find({}, WITHOUT_ID).toArray();

      return pairAuthsWithProfiles(
         parseDocument(z.array(UserAuthDataSchema), authDocuments),
         parseDocument(z.array(UserProfileDataSchema), profileDocuments)
      );
   });
}

function pairAuthsWithProfiles(
   auths: UserAuthDocument[],
   profiles: UserProfileDocument[]
): UserWithProfile[] {
   const profilesByEmail = new Map(profiles.map(profile => [profile.email, profile]));

   return auths.map(auth => {
      const profile = profilesByEmail.get(auth.email);
      if (!profile) throw new Error(`No corresponding profile document for user ${auth.email}`);

      return { auth, profile };
   });
}

export async function setUserSuspended(email: string, isSuspended: boolean): Promise<ActionResult> {
   const result = await runAction({ failureMessage: `Unable to toggle suspend for ${email}` }, async () => {
      const session = await requireAdminSession();
      if (session.user.email === email) throw new Error("Cannot suspend own account");

      const { userAuths } = await getUserCollections();
      const { matchedCount } = await userAuths.updateOne({ email }, { $set: { isSuspended } });
      if (matchedCount === 0) throw new Error(USER_NOT_FOUND_MESSAGE);

      console.log(`User ${email} has just been ${isSuspended ? "suspended" : "unsuspended"}.`);
      return { success: true } as const;
   });

   revalidatePath(ROUTES.admin);
   return result;
}

export async function deleteUser(email: string): Promise<ActionResult> {
   const result = await runAction({ failureMessage: `Unable to delete user ${email}` }, async () => {
      const session = await requireAdminSession();
      if (session.user.email === email) throw new Error("Cannot delete own account");

      const { userAuths, userProfiles } = await getUserCollections();
      const { deletedCount } = await userAuths.deleteOne({ email });
      if (deletedCount === 0) throw new Error(USER_NOT_FOUND_MESSAGE);

      await userProfiles.deleteOne({ email });

      console.log(`User ${email} has just been deleted.`);
      return { success: true } as const;
   });

   revalidatePath(ROUTES.admin);
   return result;
}

// ===== invites =====

export async function fetchAllInvites(): Promise<ActionResult<UserInviteDocument[]>> {
   return runAction({ failureMessage: "Unable to fetch invites" }, async () => {
      await requireAdminSession();

      const { invites } = await getUserCollections();
      const documents = await invites.find({}, WITHOUT_ID).toArray();

      return parseDocument(z.array(UserInviteSchema), documents);
   });
}

export async function createNewInvite(email: string): Promise<ActionResult> {
   const result = await runAction({ failureMessage: `Unable to create new invite for ${email}` }, async () => {
      await requireAdminSession();

      const { userAuths, invites } = await getUserCollections();
      if (await userAuths.findOne({ email })) throw new Error("User already fully registered");
      if (await invites.findOne({ email })) throw new Error("User already has pending invite");

      await invites.insertOne(newUserInvite(email));

      console.log(`New invite has been created for ${email}.`);
      return { success: true } as const;
   });

   revalidatePath(ROUTES.adminInvites);
   return result;
}

export async function deleteInvite(email: string): Promise<ActionResult> {
   const result = await runAction({ failureMessage: `Unable to delete invite for ${email}` }, async () => {
      await requireAdminSession();

      const { invites } = await getUserCollections();
      const { deletedCount } = await invites.deleteOne({ email });
      if (deletedCount === 0) throw new Error("Invite not found");

      console.log(`Invite for ${email} has just been deleted.`);
      return { success: true } as const;
   });

   revalidatePath(ROUTES.adminInvites);
   return result;
}
