import Container from "react-bootstrap/Container";
import PageHeading from "@/components/common/PageHeading";
import Profile from "@/components/profile/Profile";
import { checkAuthForRoute } from "@/lib/auth/checkAuthForRoute";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
   const user = await checkAuthForRoute();

   return (
      <Container>
         <PageHeading>Your Profile</PageHeading>
         <Profile user={user}/>
      </Container>
   );
}
