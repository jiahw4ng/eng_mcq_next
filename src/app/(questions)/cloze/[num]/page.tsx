import ClozeApp from "@/components/cloze/ClozeApp";
import ErrorAlert from "@/components/common/ErrorAlert";
import { checkAuthForRoute } from "@/lib/auth/checkAuthForRoute";
import { fetchCloze, fetchNumClozes } from "@/lib/mongodb/cloze-server-actions";
import { isActionError } from "@/lib/utils/actionResult";
import { oneTo } from "@/lib/utils/numbers";

export const dynamicParams = false;

export async function generateStaticParams() {
   const numClozes = await fetchNumClozes();
   if (isActionError(numClozes)) return [];

   return oneTo(numClozes).map(num => ({ num: String(num) }));
}

export default async function ClozePage({ params }: { params: Promise<{ num: string }> }) {
   const user = await checkAuthForRoute();
   const { num } = await params;

   const cloze = await fetchCloze(parseInt(num, 10));
   if (isActionError(cloze)) return <ErrorAlert message="Unable to load this cloze passage."/>;

   return <ClozeApp user={user} cloze={cloze} isDemo={false}/>;
}
