"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import axios, { AxiosError } from "axios";
import Link from "next/link";
import { useParams } from "next/navigation";
import BSForm from "react-bootstrap/Form";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { z } from "zod";
import { INVALID_RESET_TOKEN_ERROR } from "@/constants/auth";
import { UNEXPECTED_ERROR_MESSAGE } from "@/constants/messages";
import { API_ROUTES, ROUTES } from "@/constants/routes";
import { LONG_TOAST, WIDE_TOAST } from "@/constants/toast";
import { newPasswordSchema, PASSWORDS_MUST_MATCH_MESSAGE } from "@/lib/zod/fields";
import FormField from "../common/FormField";
import SubmitButton from "../common/SubmitButton";

const resetPasswordSchema = z
   .object({
      newPassword: newPasswordSchema,
      confirmPassword: z.string(),
   })
   .refine(({ newPassword, confirmPassword }) => newPassword === confirmPassword, {
      message: PASSWORDS_MUST_MATCH_MESSAGE,
      path: ["confirmPassword"],
   });

type ResetPasswordFields = z.infer<typeof resetPasswordSchema>;

export default function ResetPasswordForm() {
   const { resetPsdToken } = useParams<{ resetPsdToken: string }>();

   const form = useForm<ResetPasswordFields>({
      resolver: zodResolver(resetPasswordSchema),
      defaultValues: { newPassword: "", confirmPassword: "" },
   });

   async function resetPassword({ newPassword }: ResetPasswordFields) {
      try {
         await axios.post(API_ROUTES.resetPassword, {
            newPassword: newPassword.trim(),
            token: resetPsdToken,
         });

         form.reset();
         toast.success(
            "Password reset successfully! You may now login with your new password.",
            WIDE_TOAST
         );
      } catch (error) {
         toastResetError(error);
      }
   }

   return (
      <BSForm onSubmit={form.handleSubmit(resetPassword)} noValidate>
         <FormField form={form} name="newPassword" label="New Password:" type="text" autoComplete="off"/>
         <FormField form={form} name="confirmPassword" label="Confirm New Password:" type="text" autoComplete="off"/>

         <div className="d-flex align-items-center justify-content-center">
            <SubmitButton form={form} label="Reset Password"/>
         </div>
      </BSForm>
   );
}

function toastResetError(error: unknown) {
   if (!(error instanceof AxiosError)) {
      toast.error(UNEXPECTED_ERROR_MESSAGE, LONG_TOAST);
      return;
   }

   const apiError: string | undefined = error.response?.data.error;

   if (apiError === INVALID_RESET_TOKEN_ERROR) {
      toast.error(
         <div>
            <p>Invalid or expired link.</p>
            <p>Please check your reset link or <Link href={ROUTES.resetPassword}>request a new link</Link>.</p>
         </div>,
         WIDE_TOAST
      );
      return;
   }

   toast.error(apiError || "Request error. Please try again.", LONG_TOAST);
}
