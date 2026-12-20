"use client";

import Container from "react-bootstrap/Container";
import type { Cloze, UserProfileDocument } from "@/definitions";
import PageHeading from "../common/PageHeading";
import ClozeAttemptUI from "./ClozeAttemptUI";
import { ClozeProvider } from "./ClozeProvider";
import ClozeStatusUI from "./ClozeStatusUI";

export default function ClozeApp({ user, cloze, isDemo }: {
   user: UserProfileDocument;
   cloze: Cloze;
   isDemo: boolean;
}) {
   return (
      <Container>
         <PageHeading>
            {isDemo ? "Demo Comprehension Cloze" : `Comprehension Cloze - Q${cloze.qnNum}`}
         </PageHeading>
         <ClozeProvider user={user} cloze={cloze} isDemo={isDemo}>
            <ClozeAttemptUI/>
            <ClozeStatusUI/>
         </ClozeProvider>
      </Container>
   );
}
