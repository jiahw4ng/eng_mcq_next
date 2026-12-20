import { z } from "zod";
import {
   ApiError,
   createRouteHandler,
   HTTP_STATUS,
   parseParams,
   successResponse,
} from "@/lib/api/responses";
import { getDataStore } from "@/lib/data";
import { newUserAuthDocument } from "@/lib/data/userDocuments";
import { emailSchema, newPasswordSchema, tokenSchema } from "@/lib/zod/fields";

const INVALID_INVITE_ERROR = "Invalid email or registration token";

const reqSchema = z.object({
   email: emailSchema,
   password: newPasswordSchema,
   token: tokenSchema,
});

export const POST = createRouteHandler("Unable to register user. Please try again", async req => {
   const { email, password, token } = parseParams(reqSchema, await req.json());

   const store = await getDataStore();
   const invite = await store.findInvite(email);
   if (invite?.token !== token) throw new ApiError(INVALID_INVITE_ERROR, HTTP_STATUS.badRequest);

   // the invite might have just been used by another request
   const isRegistered = await store.registerUser(await newUserAuthDocument(email, password), token);
   if (!isRegistered) throw new ApiError(INVALID_INVITE_ERROR, HTTP_STATUS.badRequest);

   console.log(`New user successfully registered: ${email} on ${new Date().toLocaleString()}`);

   return successResponse();
});
