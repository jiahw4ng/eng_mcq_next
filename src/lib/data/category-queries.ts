import { cache } from "react";
import type { QuestionCategories } from "@/definitions";
import { store } from "./index";

// throws instead of returning an error, because no page that needs these can be shown without them.
// cached, so that each request only loads them once
export const fetchQuestionCategories = cache(
   (): Promise<QuestionCategories> => store.findQuestionCategories()
);
