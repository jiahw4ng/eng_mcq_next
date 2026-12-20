"use client";

import { useState } from "react";
import Table from "react-bootstrap/Table";
import toast from "react-hot-toast";
import type { QuestionCategories, UserWithProfile } from "@/definitions";
import { deleteUser } from "@/lib/data/admin-server-actions";
import { toastActionResult } from "@/lib/utils/toastActionResult";
import ConfirmModal from "../common/ConfirmModal";
import UserRow from "./UserRow";

const COLUMN_HEADINGS = [
   "#",
   "Email",
   "Password (Encrypted)",
   "Role",
   "Date Created",
   "Questions Data",
   "Cloze Data",
   "Mock Test Data",
   "Accumulated Points",
   "Is Suspended?",
   "Delete",
];

export default function UsersTable({ users, categories }: {
   users: UserWithProfile[];
   categories: QuestionCategories;
}) {
   const [emailToDelete, setEmailToDelete] = useState<string | null>(null);

   function confirmDelete() {
      if (emailToDelete === null) return;

      setEmailToDelete(null);
      toastActionResult(deleteUser(emailToDelete), `User ${emailToDelete} deleted successfully.`);
   }

   function cancelDelete() {
      setEmailToDelete(null);
      toast.error("User deletion cancelled.");
   }

   return (
      <>
         <div style={{ overflowX: "scroll", maxWidth: "100%", whiteSpace: "nowrap" }}>
            <Table striped="columns" style={{ fontSize: "13px" }}>
               <thead>
                  <tr>
                     {COLUMN_HEADINGS.map(heading => <th key={heading}>{heading}</th>)}
                  </tr>
               </thead>
               <tbody>
                  {users.map((user, idx) => (
                     <UserRow
                        key={user.auth.email}
                        rowNum={idx + 1}
                        user={user}
                        categories={categories}
                        onDelete={setEmailToDelete}
                     />
                  ))}
               </tbody>
            </Table>
         </div>

         <ConfirmModal
            title="Confirm Delete User"
            confirmLabel="Confirm Delete"
            isShown={emailToDelete !== null}
            onConfirm={confirmDelete}
            onCancel={cancelDelete}
         >
            Do you really want to delete the user <u>{emailToDelete}</u>?
            <br/>
            <strong className="text-danger">This cannot be undone!</strong>
            <br/>
            If they wish to rejoin, a new invite is required.
         </ConfirmModal>
      </>
   );
}
