import { z } from "zod";
import {
   ApiError,
   createRouteHandler,
   HTTP_STATUS,
   parseParams,
   successResponse,
} from "@/lib/api/responses";
import { getUserCollections } from "@/lib/mongodb/collections";
import { newUserAuthDocument, newUserProfileDocument } from "@/lib/mongodb/userDocuments";
import { emailSchema, newPasswordSchema, tokenSchema } from "@/lib/zod/fields";

const reqSchema = z.object({
   email: emailSchema,
   password: newPasswordSchema,
   token: tokenSchema,
});

export const POST = createRouteHandler("Unable to register user. Please try again", async req => {
   const { email, password, token } = parseParams(reqSchema, await req.json());

   const { userAuths, userProfiles, invites } = await getUserCollections();
   const invite = await invites.findOne({ email, token });
   if (!invite) throw new ApiError("Invalid email or registration token", HTTP_STATUS.badRequest);

   await userAuths.insertOne(await newUserAuthDocument(email, password));
   await userProfiles.insertOne(newUserProfileDocument(email));
   await invites.deleteOne({ _id: invite._id });

   console.log(`New user successfully registered: ${email} on ${new Date().toLocaleString()}`);

   return successResponse();
});
