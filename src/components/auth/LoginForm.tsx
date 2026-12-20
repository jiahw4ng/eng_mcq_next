"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import BSForm from "react-bootstrap/Form";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { z } from "zod";
import { CREDENTIALS_PROVIDER, LOGIN_ERROR_CODE } from "@/constants/auth";
import { UNEXPECTED_ERROR_MESSAGE } from "@/constants/messages";
import { ROUTES } from "@/constants/routes";
import { LONG_TOAST, WIDE_TOAST } from "@/constants/toast";
import type { LoginFormFields } from "@/definitions";
import { normaliseEmail } from "@/lib/utils/normaliseEmail";
import { emailSchema, requiredStringSchema } from "@/lib/zod/fields";
import FormField from "../common/FormField";
import SubmitButton from "../common/SubmitButton";

const loginSchema = z.object({
   email: emailSchema,
   password: requiredStringSchema,
   rememberMe: z.boolean(),
});

export default function LoginForm() {
   const router = useRouter();

   const form = useForm<LoginFormFields>({
      resolver: zodResolver(loginSchema),
      defaultValues: { email: "", password: "", rememberMe: false },
   });

   async function logIn({ email, password }: LoginFormFields) {
      const normalisedEmail = normaliseEmail(email);

      try {
         const res = await signIn(CREDENTIALS_PROVIDER, {
            email: normalisedEmail,
            password: password.trim(),
            rememberMe: true,
            redirect: false,
         });

         if (res?.error) {
            toastLoginError(res.code);
            return;
         }

         form.reset();
         router.push(ROUTES.home);
         toast.success(`Welcome, ${normalisedEmail}`, LONG_TOAST);
      } catch (error) {
         console.error(error);
         toastLoginError(LOGIN_ERROR_CODE.unknown);
      }
   }

   return (
      <BSForm onSubmit={form.handleSubmit(logIn)} noValidate>
         <FormField form={form} name="email" label="Email:" type="email" autoFocus/>
         <FormField form={form} name="password" label="Password:" type="password"/>

         <BSForm.Group className="mb-3" controlId="rememberMe">
            <BSForm.Check {...form.register("rememberMe")} type="checkbox" label="Remember Me"/>
         </BSForm.Group>

         <div className="text-center d-flex flex-column align-items-center gap-3">
            <SubmitButton form={form} label="Sign In"/>
            <Link href={ROUTES.resetPassword}>Reset Password</Link>
         </div>
      </BSForm>
   );
}

function toastLoginError(code: string | undefined) {
   switch (code) {
      case LOGIN_ERROR_CODE.invalidCredentials:
         toast.error("Sorry, your email or password was incorrect.", WIDE_TOAST);
         break;
      case LOGIN_ERROR_CODE.suspended:
         toast.error("You have been suspended. Contact support for more information.", WIDE_TOAST);
         break;
      default:
         toast.error(UNEXPECTED_ERROR_MESSAGE, LONG_TOAST);
   }
}
