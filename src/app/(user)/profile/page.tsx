import Container from "react-bootstrap/Container";
import PageHeading from "@/components/common/PageHeading";
import Profile from "@/components/profile/Profile";
import { checkAuthForRoute } from "@/lib/auth/checkAuthForRoute";
import { fetchQuestionCategories } from "@/lib/data/category-queries";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
   const user = await checkAuthForRoute();
   const categories = await fetchQuestionCategories();

   return (
      <Container>
         <PageHeading>Your Profile</PageHeading>
         <Profile user={user} categories={categories}/>
      </Container>
   );
}
