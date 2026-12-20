import RequestPasswordResetForm from "@/components/auth/RequestPasswordResetForm";
import FormCard from "@/components/common/FormCard";

export default function RequestPasswordResetPage() {
   return (
      <FormCard title="Forgot your password?">
         <RequestPasswordResetForm/>
      </FormCard>
   );
}
