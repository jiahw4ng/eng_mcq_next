"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import BSForm from "react-bootstrap/Form";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { createNewInvite } from "@/lib/mongodb/admin-server-actions";
import { normaliseEmail } from "@/lib/utils/normaliseEmail";
import { toastActionResult } from "@/lib/utils/toastActionResult";
import { emailSchema } from "@/lib/zod/fields";
import FormField from "../common/FormField";
import SubmitButton from "../common/SubmitButton";

const inviteSchema = z.object({ email: emailSchema });

type InviteFields = z.infer<typeof inviteSchema>;

export default function InviteForm() {
   const form = useForm<InviteFields>({
      resolver: zodResolver(inviteSchema),
      defaultValues: { email: "" },
   });

   async function inviteUser({ email }: InviteFields) {
      const newEmail = normaliseEmail(email);

      await toastActionResult(
         createNewInvite(newEmail),
         `Successfully created new user invite for ${newEmail}`
      );
      form.reset();
   }

   return (
      <BSForm onSubmit={form.handleSubmit(inviteUser)} noValidate>
         <FormField form={form} name="email" label="New User Email:" type="email" autoComplete="off"/>

         <div className="text-center">
            <SubmitButton form={form} label="Generate Unique Link"/>
         </div>
      </BSForm>
   );
}
