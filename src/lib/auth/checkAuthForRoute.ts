import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { ROUTES } from "@/constants/routes";
import type { UserProfileDocument } from "@/definitions";
import { fetchUserProfile } from "../mongodb/user-server-actions";
import { isActionError } from "../utils/actionResult";
import { isAdmin } from "./guards";

// for pages: redirects to the home page if the user is not allowed to view them

export async function checkAuthForRoute(): Promise<UserProfileDocument> {
   const session = await auth();
   if (!session) redirect(ROUTES.home);

   const profile = await fetchUserProfile(session.user.email);
   if (isActionError(profile)) redirect(ROUTES.home);

   return profile;
}

export async function checkAdminForRoute(): Promise<void> {
   const session = await auth();
   if (!isAdmin(session)) redirect(ROUTES.home);
}
