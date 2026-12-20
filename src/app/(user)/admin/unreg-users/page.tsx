import InviteForm from "@/components/admin/InviteForm";
import InvitesTable from "@/components/admin/InvitesTable";
import ErrorAlert from "@/components/common/ErrorAlert";
import FormCard from "@/components/common/FormCard";
import { checkAdminForRoute } from "@/lib/auth/checkAuthForRoute";
import { fetchAllInvites } from "@/lib/mongodb/admin-server-actions";
import { isActionError } from "@/lib/utils/actionResult";

export default async function InvitesPage() {
   await checkAdminForRoute();

   const invites = await fetchAllInvites();
   if (isActionError(invites)) return <ErrorAlert message={invites.error}/>;

   return (
      <>
         <FormCard title="Create New (Unregistered) User">
            <InviteForm/>
         </FormCard>
         <InvitesTable invites={invites}/>
      </>
   );
}
