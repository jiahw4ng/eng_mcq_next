import MockTest from "@/components/mock-test/MockTest";
import { checkAuthForRoute } from "@/lib/auth/checkAuthForRoute";
import { fetchNumMockTests } from "@/lib/mongodb/mock-test-queries";
import { isActionError } from "@/lib/utils/actionResult";
import { oneTo } from "@/lib/utils/numbers";

export async function generateStaticParams() {
   const numMockTests = await fetchNumMockTests();
   if (isActionError(numMockTests)) return [];

   return oneTo(numMockTests).map(num => ({ num: String(num) }));
}

export default async function MockTestPage({ params }: { params: Promise<{ num: string }> }) {
   const user = await checkAuthForRoute();
   const { num } = await params;

   return <MockTest mockTestNumber={parseInt(num, 10)} user={user}/>;
}
