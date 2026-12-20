import Link from "next/link";
import { Suspense } from "react";
import Container from "react-bootstrap/Container";
import Skeleton from "react-loading-skeleton";
import UsersTable from "@/components/admin/UsersTable";
import ErrorAlert from "@/components/common/ErrorAlert";
import PageHeading from "@/components/common/PageHeading";
import { ROUTES } from "@/constants/routes";
import { checkAdminForRoute } from "@/lib/auth/checkAuthForRoute";
import { fetchAllUsers } from "@/lib/data/admin-server-actions";
import { fetchQuestionCategories } from "@/lib/data/category-queries";
import { isActionError } from "@/lib/utils/actionResult";

export default async function AdminHomePage() {
   await checkAdminForRoute();

   return (
      <Container fluid>
         <PageHeading>All Users</PageHeading>
         <Suspense fallback={<Skeleton height={50}/>}>
            <AllUsers/>
         </Suspense>
      </Container>
   );
}

async function AllUsers() {
   const users = await fetchAllUsers();
   if (isActionError(users)) return <ErrorAlert message={users.error}/>;

   const categories = await fetchQuestionCategories();

   return (
      <>
         <UsersTable users={users} categories={categories}/>
         <div className="my-3 text-center">
            <Link href={ROUTES.adminInvites} className="btn btn-lg btn-success w-50">Unregistered Users</Link>
         </div>
      </>
   );
}
