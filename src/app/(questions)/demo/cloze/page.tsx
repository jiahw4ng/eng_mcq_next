import ClozeApp from "@/components/cloze/ClozeApp";
import ErrorAlert from "@/components/common/ErrorAlert";
import { EMPTY_USER } from "@/constants/emptyUser";
import { DEMO_CLOZE_NUM } from "@/constants/quiz";
import { fetchCloze } from "@/lib/mongodb/cloze-server-actions";
import { isActionError } from "@/lib/utils/actionResult";

export default async function DemoClozePage() {
   const demoCloze = await fetchCloze(DEMO_CLOZE_NUM);
   if (isActionError(demoCloze)) return <ErrorAlert message="Unable to load the demo cloze passage."/>;

   return <ClozeApp user={EMPTY_USER} cloze={demoCloze} isDemo/>;
}
