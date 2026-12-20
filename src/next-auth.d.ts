import "next-auth";
import { DefaultSession } from "next-auth";
import type { UserRole } from "@/definitions";

declare module "next-auth" {
   interface User {
      email: string;
      passwordHash: string;
      role: UserRole;
      psdResetToken: string | null;
      psdResetTokenExpiry: string | null;
      dateCreated: string;
      maxAge: number;
   }

   interface Session {
      user: {
         email: string;
         role: UserRole;
      } & DefaultSession["user"];
   }
}

declare module "@auth/core/adapters" {
   interface AdapterUser {
      email: string;
      passwordHash: string;
      role: UserRole;
      psdResetToken: string | null;
      psdResetTokenExpiry: string | null;
      dateCreated: string;
      maxAge: number;
   }
}
