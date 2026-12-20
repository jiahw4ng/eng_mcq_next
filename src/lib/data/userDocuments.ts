import { USER_ROLE } from "@/constants/auth";
import type { UserAuthDocument, UserInviteDocument } from "@/definitions";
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

export function newUserInvite(email: string): UserInviteDocument {
   return { email, token: generateToken(), dateCreated: now() };
}
