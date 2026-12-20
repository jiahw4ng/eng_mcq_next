import { z } from "zod";
import { USER_ROLE } from "@/constants/auth";
import { CollectionsSchema } from "./qns-cloze-schemas";

export const UserAuthDataSchema = z.object({
   email: z.string().email().nonempty(),
   passwordHash: z.string().nonempty(),
   role: z.enum(USER_ROLE),
   psdResetToken: z.string().nonempty().nullable(),
   psdResetTokenExpiry: z.string().nonempty().nullable(),
   dateCreated: z.string().nonempty(),
   isSuspended: z.boolean(),
}).strict();

const McqCategoryUserDataSchema = z.object({
   numQnsAttempted: z.number(),
   wrongQnNums: z.array(z.number()),
   // missing from profiles that have not answered a random set since this was added
   randomDoneQnNums: z.array(z.number()).default([]),
}).strict();

export const UserProfileDataSchema = z.object({
   email: z.string().email().nonempty(),
   qnData: z.object({
      gep: McqCategoryUserDataSchema,
      phrasalVerbs: McqCategoryUserDataSchema,
      psleWordsCloze: McqCategoryUserDataSchema,
      psleWordsMcq: McqCategoryUserDataSchema,
      pslePhrasesCloze: McqCategoryUserDataSchema,
      psleGrammar: McqCategoryUserDataSchema,
      spelling: McqCategoryUserDataSchema,
      definition: McqCategoryUserDataSchema,
      demo: McqCategoryUserDataSchema,
      test: McqCategoryUserDataSchema
   }),
   clozeData: z.array(
      z.object({
         qnNum: z.number(),
         correctAns: z.array(z.number())
      })
   ),
   mockTestData: z.array(
      z.object({
         mockTestNumber: z.number(),
         score: z.number(),
         dateAttempted: z.date().optional(),
         wrongQuestions: z.array(
            z.object({
               col: CollectionsSchema,
               qnNum: z.number(),
               userWrongAns: z.string()
            })
         ),
         clozeData: z.array(
            z.object({
               blankNum: z.number(),
               ans: z.string(),
               isCorrect: z.boolean()
            })
         )
      })
   ),
   score: z.number(),
   dateCreated: z.string().nonempty(),
}).strict()

export const UserInviteSchema = z.object({
   email: z.string().email().nonempty(),
   token: z.string().nonempty(),
   dateCreated: z.string().nonempty(),
}).strict()
