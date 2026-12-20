import type { Session } from "next-auth";
import { auth } from "@/auth";
import { USER_ROLE } from "@/constants/auth";

const UNAUTHORISED_MESSAGE = "Unauthorised";

export const isAdmin = (session: Session | null) => session?.user.role === USER_ROLE.admin;

export async function requireSession(): Promise<Session> {
   const session = await auth();
   if (!session) throw new Error(UNAUTHORISED_MESSAGE);

   return session;
}

export async function requireOwnSession(email: string): Promise<Session> {
   const session = await requireSession();
   if (session.user.email !== email) throw new Error(UNAUTHORISED_MESSAGE);

   return session;
}

export async function requireAdminSession(): Promise<Session> {
   const session = await requireSession();
   if (!isAdmin(session)) throw new Error(UNAUTHORISED_MESSAGE);

   return session;
}
