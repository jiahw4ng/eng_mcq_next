"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import axios, { AxiosError } from "axios";
import Link from "next/link";
import { useParams } from "next/navigation";
import { signIn } from "next-auth/react";
import BSForm from "react-bootstrap/Form";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { z } from "zod";
import { CREDENTIALS_PROVIDER } from "@/constants/auth";
import { UNEXPECTED_ERROR_MESSAGE } from "@/constants/messages";
import { API_ROUTES, ROUTES } from "@/constants/routes";
import { LONG_TOAST, WIDE_TOAST } from "@/constants/toast";
import { delay } from "@/lib/utils/delay";
import { normaliseEmail } from "@/lib/utils/normaliseEmail";
import { emailSchema, newPasswordSchema, PASSWORDS_MUST_MATCH_MESSAGE } from "@/lib/zod/fields";
import FormField from "../common/FormField";
import SubmitButton from "../common/SubmitButton";

const TIME_TO_READ_WELCOME_MS = 3000;

const registrationSchema = z
   .object({
      email: emailSchema,
      password: newPasswordSchema,
      confirmPassword: z.string(),
   })
   .refine(({ password, confirmPassword }) => password === confirmPassword, {
      message: PASSWORDS_MUST_MATCH_MESSAGE,
      path: ["confirmPassword"],
   });

type RegistrationFields = z.infer<typeof registrationSchema>;

export default function RegistrationForm() {
   const { regToken } = useParams<{ regToken: string }>();

   const form = useForm<RegistrationFields>({
      resolver: zodResolver(registrationSchema),
      defaultValues: { email: "", password: "", confirmPassword: "" },
   });

   async function registerUser(fields: RegistrationFields) {
      const credentials = {
         email: normaliseEmail(fields.email),
         password: fields.password.trim(),
      };

      try {
         await axios.post(API_ROUTES.createUser, { ...credentials, token: regToken });

         form.reset();
         toastRegistered();
         await delay(TIME_TO_READ_WELCOME_MS);

         await signIn(CREDENTIALS_PROVIDER, {
            ...credentials,
            rememberMe: false,
            redirectTo: ROUTES.home,
         });
      } catch (error) {
         toastRegistrationError(error);
      }
   }

   return (
      <BSForm onSubmit={form.handleSubmit(registerUser)} noValidate>
         <FormField form={form} name="email" label="Email:" type="email" autoComplete="off"/>
         <FormField form={form} name="password" label="Password:" type="text" autoComplete="off"/>
         <FormField form={form} name="confirmPassword" label="Confirm Password:" type="text" autoComplete="off"/>

         <div className="text-center d-flex flex-column align-items-center gap-3">
            <SubmitButton form={form} label="Register Account"/>
         </div>
      </BSForm>
   );
}

function toastRegistered() {
   toast.success(
      <div>
         <p>Your account was successfully created.</p>
         <p>You now have access to all features.</p>
         <p>Logging in...</p>
      </div>,
      WIDE_TOAST
   );
}

function toastRegistrationError(error: unknown) {
   if (!(error instanceof AxiosError)) {
      toast.error(UNEXPECTED_ERROR_MESSAGE, LONG_TOAST);
      return;
   }

   toast.error(
      <div>
         <p>Sorry, we were unable to create your account.</p>
         <p>If you have already registered, please <Link href={ROUTES.login}>Log In</Link>.</p>
         <p>If you do intend to register, please check your email and registration link. Make sure you have an internet connection.</p>
      </div>,
      WIDE_TOAST
   );
}
