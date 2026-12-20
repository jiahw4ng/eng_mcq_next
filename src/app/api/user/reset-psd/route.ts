import { z } from "zod";
import { INVALID_RESET_TOKEN_ERROR } from "@/constants/auth";
import type { UserAuthDocument } from "@/definitions";
import {
   ApiError,
   createRouteHandler,
   GENERIC_API_ERROR,
   HTTP_STATUS,
   parseParams,
   successResponse,
} from "@/lib/api/responses";
import { hashPassword } from "@/lib/auth/hashPassword";
import { sendResetPasswordUpdateEmail } from "@/lib/email/emailActions";
import { getUserCollections } from "@/lib/data/mongo/collections";
import { newPasswordSchema, tokenSchema } from "@/lib/zod/fields";

const reqSchema = z.object({
   newPassword: newPasswordSchema,
   token: tokenSchema,
});

// NOTE: no emails are handled here, this prevents brute forcing reset token
// even if token is found, attacker won't know which account password got reset
// user will be notified of password reset via email
export const POST = createRouteHandler(GENERIC_API_ERROR, async req => {
   const { newPassword, token } = parseParams(reqSchema, await req.json());

   const { userAuths } = await getUserCollections();
   const user = await userAuths.findOne({ psdResetToken: token });
   if (!user || isResetTokenExpired(user)) {
      throw new ApiError(INVALID_RESET_TOKEN_ERROR, HTTP_STATUS.serverError);
   }

   const { modifiedCount } = await userAuths.updateOne({ psdResetToken: token }, {
      $set: {
         passwordHash: await hashPassword(newPassword),
         psdResetToken: null,
         psdResetTokenExpiry: null,
      },
   });
   if (modifiedCount === 0) throw new ApiError(GENERIC_API_ERROR, HTTP_STATUS.serverError);

   await sendResetPasswordUpdateEmail(user.email);

   return successResponse();
});

function isResetTokenExpired({ psdResetTokenExpiry }: UserAuthDocument): boolean {
   return !psdResetTokenExpiry || new Date(psdResetTokenExpiry) < new Date();
}
