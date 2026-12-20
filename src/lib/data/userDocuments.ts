import { USER_ROLE } from "@/constants/auth";
import { EMPTY_USER } from "@/constants/emptyUser";
import type { UserAuthDocument, UserInviteDocument, UserProfileDocument } from "@/definitions";
import { generateToken } from "../auth/generateToken";
import { hashPassword } from "../auth/hashPassword";

const now = () => new Date().toISOString();

export async function newUserAuthDocument(
   email: string,
   password: string
): Promise<UserAuthDocument> {
   return {
      email,
      passwordHash: await hashPassword(password),
      role: USER_ROLE.user,
      psdResetToken: null,
      psdResetTokenExpiry: null,
      dateCreated: now(),
      isSuspended: false,
   };
}

export function newUserProfileDocument(email: string): UserProfileDocument {
   return { ...EMPTY_USER, email, dateCreated: now() };
}

export function newUserInvite(email: string): UserInviteDocument {
   return { email, token: generateToken(), dateCreated: now() };
}
