import LoginForm from "@/components/auth/LoginForm";
import FormCard from "@/components/common/FormCard";
import { SITE_NAME } from "@/constants/site";

export default function LoginPage() {
   return (
      <FormCard title={`Sign In to ${SITE_NAME}`}>
         <LoginForm/>
      </FormCard>
   );
}
