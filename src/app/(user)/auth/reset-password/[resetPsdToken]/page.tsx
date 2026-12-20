import ResetPasswordForm from "@/components/auth/ResetPasswordForm";
import FormCard from "@/components/common/FormCard";

export default function ResetPasswordPage() {
   return (
      <FormCard title="Enter a new password:">
         <ResetPasswordForm/>
      </FormCard>
   );
}
