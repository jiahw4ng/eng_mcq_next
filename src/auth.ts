import { compare } from "bcryptjs";
import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { z } from "zod";
import { LOGIN_ERROR_CODE, SESSION_MAX_AGE_SECONDS } from "@/constants/auth";
import { API_ROUTES, ROUTES } from "@/constants/routes";
import { BASE_URL } from "@/constants/site";
import { MS_PER_SECOND } from "@/constants/time";
import type { UserAuthDocument, UserRole } from "@/definitions";
import { HTTP_STATUS } from "@/lib/api/responses";

type LoginErrorCode = (typeof LOGIN_ERROR_CODE)[keyof typeof LOGIN_ERROR_CODE];

class LoginError extends CredentialsSignin {
   constructor(code: LoginErrorCode) {
      super();
      this.code = code;
   }
}

// checkbox values are sent as strings
const credentialsSchema = z.object({
   email: z.string().nonempty().email(),
   password: z.string().nonempty(),
   rememberMe: z.enum(["true", "false"]).transform(value => value === "true"),
});

async function authenticate(credentials: unknown) {
   const { email, password, rememberMe } = parseCredentials(credentials);
   const user = await fetchUserByEmail(email);

   const isPasswordCorrect = await compare(password, user.passwordHash);
   if (!isPasswordCorrect) throw new LoginError(LOGIN_ERROR_CODE.invalidCredentials);
   if (user.isSuspended) throw new LoginError(LOGIN_ERROR_CODE.suspended);

   const maxAge = rememberMe ? SESSION_MAX_AGE_SECONDS.remembered : SESSION_MAX_AGE_SECONDS.default;

   return { ...user, maxAge };
}

function parseCredentials(credentials: unknown) {
   const result = credentialsSchema.safeParse(credentials);
   if (!result.success) throw new LoginError(LOGIN_ERROR_CODE.invalidCredentials);

   return result.data;
}

async function fetchUserByEmail(email: string): Promise<UserAuthDocument> {
   const url = `${BASE_URL}${API_ROUTES.getUserForAuth}?email=${encodeURIComponent(email)}`;
   const headers = { Authorization: `Bearer ${process.env.AUTH_SECRET}` };

   const res = await fetch(url, { headers }).catch(() => null);
   if (res?.status !== HTTP_STATUS.ok) throw new LoginError(LOGIN_ERROR_CODE.invalidCredentials);

   const { userDoc } = await res.json();
   return userDoc;
}

export const { handlers, auth, signIn, signOut } = NextAuth({
   pages: {
      signIn: ROUTES.login,
   },

   providers: [
      Credentials({
         credentials: {
            email: { label: "Email:", type: "email" },
            password: { label: "Password:", type: "password" },
            rememberMe: { label: "Remember me", type: "checkbox" }
         },
         async authorize(credentials) {
            try {
               return await authenticate(credentials);
            } catch (error) {
               if (error instanceof LoginError) throw error;
               throw new LoginError(LOGIN_ERROR_CODE.unknown);
            }
         },
      }),
   ],

   session: {
      strategy: "jwt",
   },

   callbacks: {
      signIn() {
         return true;
      },
      authorized({ auth }) {
         return !!auth;
      },
      jwt({ token, user }) {
         // user is only present when logging in
         if (!user) return token;

         const nowInSeconds = Math.floor(Date.now() / MS_PER_SECOND);

         return {
            ...token,
            email: user.email,
            role: user.role,
            exp: nowInSeconds + user.maxAge,
         };
      },
      session({ session, token }) {
         session.user.email = token.email as string;
         session.user.role = token.role as UserRole;
         session.user.maxAge = token.maxAge as number;
         return session;
      },
   },

   secret: process.env.AUTH_SECRET,

   trustHost: true,
});
