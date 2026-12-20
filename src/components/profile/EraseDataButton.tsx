"use client";

import { Trash2 } from "lucide-react";
import { useState } from "react";
import Button from "react-bootstrap/Button";
import { resetUserData } from "@/lib/mongodb/user-server-actions";
import { toastActionResult } from "@/lib/utils/toastActionResult";
import ConfirmModal from "../common/ConfirmModal";

export default function EraseDataButton({ email }: { email: string }) {
   const [isConfirmShown, setIsConfirmShown] = useState(false);

   async function eraseData() {
      await toastActionResult(resetUserData(email), "Your data has been erased.");
      setIsConfirmShown(false);
   }

   return (
      <>
         <Button
            variant="danger"
            onClick={() => setIsConfirmShown(true)}
            className="d-flex align-items-center px-4"
         >
            <Trash2 className="me-1"/>
            <strong>Erase all data</strong>
         </Button>

         <ConfirmModal
            title="Confirmation"
            confirmLabel="Confirm Erase"
            isShown={isConfirmShown}
            onConfirm={eraseData}
            onCancel={() => setIsConfirmShown(false)}
         >
            Do you really want to erase all your question answering data?
            This <strong>cannot</strong> be undone!
         </ConfirmModal>
      </>
   );
}
