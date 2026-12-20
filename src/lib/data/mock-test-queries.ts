import type { ActionResult, MTDataType } from "@/definitions";
import { MTDataSchema } from "../zod/qns-cloze-schemas";
import { getMockTestCollection, WITHOUT_ID } from "./mongo/collections";
import { parseDocument, runAction } from "./runAction";

export async function fetchMockTestData(mockTestNumber: number): Promise<ActionResult<MTDataType>> {
   const options = { failureMessage: `Unable to fetch mock test ${mockTestNumber} from database` };

   return runAction(options, async () => {
      const mockTests = await getMockTestCollection();
      const mockTest = await mockTests.findOne({ mockTestNumber }, WITHOUT_ID);

      return parseDocument(MTDataSchema, mockTest);
   });
}

export async function fetchNumMockTests(): Promise<ActionResult<number>> {
   const options = { failureMessage: "Unable to fetch number of mock tests from database" };

   return runAction(options, async () => {
      const mockTests = await getMockTestCollection();
      return mockTests.countDocuments();
   });
}
