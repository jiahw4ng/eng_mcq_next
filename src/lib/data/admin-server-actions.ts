"use server";

import { revalidatePath } from "next/cache";
import { ROUTES } from "@/constants/routes";
import type { ActionResult, UserInviteDocument, UserWithProfile } from "@/definitions";
import { requireAdminSession } from "../auth/guards";
import { getDataStore } from "./index";
import { runAction } from "./runAction";
import { newUserInvite } from "./userDocuments";

const USER_NOT_FOUND_MESSAGE = "User not found";

// ===== users =====

export async function fetchAllUsers(): Promise<ActionResult<UserWithProfile[]>> {
   return runAction({ failureMessage: "Unable to fetch all users" }, async () => {
      await requireAdminSession();

      const store = await getDataStore();
      return store.findAllUsers();
   });
}

export async function setUserSuspended(email: string, isSuspended: boolean): Promise<ActionResult> {
   const result = await runAction({ failureMessage: `Unable to toggle suspend for ${email}` }, async () => {
      const session = await requireAdminSession();
      if (session.user.email === email) throw new Error("Cannot suspend own account");

      const store = await getDataStore();
      const isFound = await store.setUserSuspended(email, isSuspended);
      if (!isFound) throw new Error(USER_NOT_FOUND_MESSAGE);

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

      const store = await getDataStore();
      const isFound = await store.deleteUser(email);
      if (!isFound) throw new Error(USER_NOT_FOUND_MESSAGE);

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

      const store = await getDataStore();
      return store.findAllInvites();
   });
}

export async function createNewInvite(email: string): Promise<ActionResult> {
   const result = await runAction({ failureMessage: `Unable to create new invite for ${email}` }, async () => {
      await requireAdminSession();

      const store = await getDataStore();
      if (await store.findUserAuth(email)) throw new Error("User already fully registered");
      if (await store.findInvite(email)) throw new Error("User already has pending invite");

      await store.createInvite(newUserInvite(email));

      console.log(`New invite has been created for ${email}.`);
      return { success: true } as const;
   });

   revalidatePath(ROUTES.adminInvites);
   return result;
}

export async function deleteInvite(email: string): Promise<ActionResult> {
   const result = await runAction({ failureMessage: `Unable to delete invite for ${email}` }, async () => {
      await requireAdminSession();

      const store = await getDataStore();
      const isFound = await store.deleteInvite(email);
      if (!isFound) throw new Error("Invite not found");

      console.log(`Invite for ${email} has just been deleted.`);
      return { success: true } as const;
   });

   revalidatePath(ROUTES.adminInvites);
   return result;
}
