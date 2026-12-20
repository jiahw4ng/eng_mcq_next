import { checkAuthForRoute } from "@/lib/auth/checkAuthForRoute";
import { fetchUserAuth } from "@/lib/mongodb/user-server-actions";

// hidden page for debugging
export default async function UserJsonPage() {
   const userProfile = await checkAuthForRoute();
   const userAuth = await fetchUserAuth(userProfile.email);

   return (
      <div className="vstack gap-5">
         <JsonDump value={userAuth}/>
         <JsonDump value={userProfile}/>
      </div>
   );
}

function JsonDump({ value }: { value: unknown }) {
   const numIndentSpaces = 3;
   return <pre style={{ fontSize: "7px" }}>{JSON.stringify(value, null, numIndentSpaces)}</pre>;
}
