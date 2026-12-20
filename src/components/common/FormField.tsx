"use client";

import BSForm from "react-bootstrap/Form";
import type { FieldValues, Path, UseFormReturn } from "react-hook-form";

export default function FormField<T extends FieldValues>({
   form,
   name,
   label,
   ...controlProps
}: {
   form: UseFormReturn<T>;
   name: Path<T>;
   label: string;
   type: "email" | "password" | "text";
   autoComplete?: string;
   autoFocus?: boolean;
}) {
   const { register, trigger, getFieldState, formState } = form;
   const { error } = getFieldState(name, formState);

   return (
      <BSForm.Group className="mb-3" controlId={name}>
         <BSForm.Label>{label}</BSForm.Label>
         <BSForm.Control
            {...register(name)}
            {...controlProps}
            onBlur={() => trigger(name)}
         />
         <BSForm.Text className="text-danger">{error?.message}</BSForm.Text>
      </BSForm.Group>
   );
}
