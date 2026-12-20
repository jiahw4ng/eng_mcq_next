"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import axios, { AxiosError } from "axios";
import Link from "next/link";
import BSForm from "react-bootstrap/Form";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { z } from "zod";
import { UNEXPECTED_ERROR_MESSAGE } from "@/constants/messages";
import { API_ROUTES, ROUTES } from "@/constants/routes";
import { WIDE_TOAST } from "@/constants/toast";
import { normaliseEmail } from "@/lib/utils/normaliseEmail";
import { emailSchema } from "@/lib/zod/fields";
import FormField from "../common/FormField";
import SubmitButton from "../common/SubmitButton";

const requestResetSchema = z.object({ email: emailSchema });

type RequestResetFields = z.infer<typeof requestResetSchema>;

export default function RequestPasswordResetForm() {
   const form = useForm<RequestResetFields>({
      resolver: zodResolver(requestResetSchema),
      defaultValues: { email: "" },
   });

   async function requestResetLink({ email }: RequestResetFields) {
      try {
         await axios.post(API_ROUTES.requestPasswordReset, { email: normaliseEmail(email) });

         form.reset();
         toast.success(
            <div>
               <p>If your email is registered with us, you will receive a password reset link.</p>
               <p>Please also check your spam folder.</p>
            </div>,
            WIDE_TOAST
         );
      } catch (error) {
         const isRequestError = error instanceof AxiosError;
         toast.error(isRequestError ? "Request error. Try again." : UNEXPECTED_ERROR_MESSAGE);
      }
   }

   return (
      <BSForm onSubmit={form.handleSubmit(requestResetLink)} noValidate>
         <FormField form={form} name="email" label="Enter your email to get a reset link:" type="email"/>

         <div className="text-center d-flex flex-column align-items-center gap-3">
            <SubmitButton form={form} label="Reset Password"/>
            <Link href={ROUTES.login}>Back to Log In</Link>
         </div>
      </BSForm>
   );
}
