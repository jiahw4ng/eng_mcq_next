"use client";

import { DateTime } from "luxon";
import Button from "react-bootstrap/Button";
import Card from "react-bootstrap/Card";
import Container from "react-bootstrap/Container";
import Table from "react-bootstrap/Table";
import { registerPath } from "@/constants/routes";
import { BASE_URL } from "@/constants/site";
import type { UserInviteDocument } from "@/definitions";
import { deleteInvite } from "@/lib/mongodb/admin-server-actions";
import { toastActionResult } from "@/lib/utils/toastActionResult";

export default function InvitesTable({ invites }: { invites: UserInviteDocument[] }) {
   return (
      <Container>
         <Card className="shadow-lg border-0">
            <Card.Body>
               <Table striped style={{ fontSize: "12px" }}>
                  <thead>
                     <tr>
                        <th>Email</th>
                        <th>Date Created</th>
                        <th colSpan={2}>Unique Invite Link</th>
                     </tr>
                  </thead>
                  <tbody>
                     {invites.map(invite => <InviteRow key={invite.email} invite={invite}/>)}
                     <tr>
                        <td colSpan={4} className="text-center text-secondary fst-italic">
                           Invites will appear here
                        </td>
                     </tr>
                  </tbody>
               </Table>
            </Card.Body>
         </Card>
      </Container>
   );
}

function InviteRow({ invite: { email, dateCreated, token } }: { invite: UserInviteDocument }) {
   const handleDelete = () =>
      toastActionResult(deleteInvite(email), `Invite for ${email} deleted successfully`);

   return (
      <tr>
         <td>{email}</td>
         <td>{DateTime.fromISO(dateCreated).toISODate()}</td>
         <td style={{ maxWidth: "400px" }}>{`${BASE_URL}${registerPath(token)}`}</td>
         <td>
            <Button variant="danger" size="sm" onClick={handleDelete}>Delete</Button>
         </td>
      </tr>
   );
}
