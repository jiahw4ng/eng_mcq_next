import type { ActionResult, MTDataType } from "@/definitions";
import { getDataStore } from "./index";
import { runAction } from "./runAction";

export async function fetchMockTestData(mockTestNumber: number): Promise<ActionResult<MTDataType>> {
   const options = { failureMessage: `Unable to fetch mock test ${mockTestNumber} from database` };

   return runAction(options, async () => {
      const store = await getDataStore();
      const mockTest = await store.findMockTest(mockTestNumber);
      if (!mockTest) throw new Error(`Cannot find mock test ${mockTestNumber}`);

      return mockTest;
   });
}

export async function fetchNumMockTests(): Promise<ActionResult<number>> {
   const options = { failureMessage: "Unable to fetch number of mock tests from database" };

   return runAction(options, async () => {
      const store = await getDataStore();
      return store.countMockTests();
   });
}
