import { z } from "zod";
import { RESET_TOKEN_LIFETIME_HOURS } from "@/constants/auth";
import { MS_PER_HOUR } from "@/constants/time";
import {
   ApiError,
   createRouteHandler,
   GENERIC_API_ERROR,
   HTTP_STATUS,
   parseParams,
   successResponse,
} from "@/lib/api/responses";
import { generateToken } from "@/lib/auth/generateToken";
import { sendPasswordResetEmail } from "@/lib/email/emailActions";
import { getUserCollections } from "@/lib/data/mongo/collections";
import { emailSchema } from "@/lib/zod/fields";

const reqSchema = z.object({ email: emailSchema });

export const POST = createRouteHandler(GENERIC_API_ERROR, async req => {
   const { email } = parseParams(reqSchema, await req.json());

   const { userAuths } = await getUserCollections();
   const user = await userAuths.findOne({ email });

   // pretend to succeed, so that nobody can find out which emails are registered
   if (!user) return successResponse();

   const psdResetToken = generateToken();
   const psdResetTokenExpiry = getResetTokenExpiry();

   await sendPasswordResetEmail(email, psdResetToken, psdResetTokenExpiry);

   const { modifiedCount } = await userAuths.updateOne(
      { email },
      { $set: { psdResetToken, psdResetTokenExpiry } }
   );
   if (modifiedCount === 0) throw new ApiError(GENERIC_API_ERROR, HTTP_STATUS.serverError);

   return successResponse();
});

function getResetTokenExpiry(): string {
   return new Date(Date.now() + RESET_TOKEN_LIFETIME_HOURS * MS_PER_HOUR).toISOString();
}
