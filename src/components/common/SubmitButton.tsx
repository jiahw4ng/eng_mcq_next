"use client";

import Button from "react-bootstrap/Button";
import Spinner from "react-bootstrap/Spinner";
import type { FieldValues, UseFormReturn } from "react-hook-form";

export default function SubmitButton<T extends FieldValues>({ form, label }: {
   form: UseFormReturn<T>;
   label: string;
}) {
   const { isValid, isDirty, isSubmitting } = form.formState;

   return (
      <Button
         type="submit"
         variant="success"
         className="w-50"
         disabled={!isDirty || !isValid || isSubmitting}
      >
         {isSubmitting ? <Spinner size="sm"/> : label}
      </Button>
   );
}
