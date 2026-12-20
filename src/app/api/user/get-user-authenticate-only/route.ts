import { NextResponse } from "next/server";
import { z } from "zod";
import { ApiError, createRouteHandler, HTTP_STATUS, parseParams } from "@/lib/api/responses";
import { getUserCollections } from "@/lib/data/mongo/collections";
import { emailSchema } from "@/lib/zod/fields";

const paramSchema = z.object({ email: emailSchema });

// this route is only used server-side in the auth.ts file,
// which identifies itself with the Auth.js secret
export const GET = createRouteHandler("Error while fetching user", async req => {
   const isAuthorised = req.headers.get("Authorization") === `Bearer ${process.env.AUTH_SECRET}`;
   if (!isAuthorised) throw new ApiError("Unauthorised", HTTP_STATUS.unauthorised);

   const { email } = parseParams(paramSchema, { email: req.nextUrl.searchParams.get("email") });

   const { userAuths } = await getUserCollections();
   const userDoc = await userAuths.findOne({ email });
   if (!userDoc) throw new ApiError("No user found", HTTP_STATUS.notFound);

   return NextResponse.json({ userDoc }, { status: HTTP_STATUS.ok });
});
