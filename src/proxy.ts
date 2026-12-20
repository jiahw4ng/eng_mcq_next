import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { ROUTES } from "@/constants/routes";
import { BASE_URL } from "@/constants/site";
import { isAdmin } from "@/lib/auth/guards";

const LOGGED_IN_PATHS = [
   "/cloze",
   "/mcq",
   "/profile",
   "/test",
   "/spelling",
   "/definitions",
];

const redirectTo = (path: string) => NextResponse.redirect(`${BASE_URL}${path}`);

export const proxy = auth(({ nextUrl: { pathname }, auth: session }) => {
   // covers the login, registration and password reset pages
   const isLoggedOutPath = pathname.startsWith(ROUTES.login);
   const isLoggedInPath = LOGGED_IN_PATHS.some(path => pathname.startsWith(path));
   const isAdminPath = pathname.startsWith(ROUTES.admin);

   if (isLoggedOutPath && session) return redirectTo(ROUTES.home);
   if (isLoggedInPath && !session) return redirectTo(ROUTES.login);
   if (isAdminPath && !isAdmin(session)) return redirectTo(ROUTES.home);

   return NextResponse.next();
});

export const config = {
   matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
