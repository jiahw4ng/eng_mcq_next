"use client";

import { Info } from "lucide-react";
import { DateTime } from "luxon";
import OverlayTrigger from "react-bootstrap/OverlayTrigger";
import Popover from "react-bootstrap/Popover";
import { POINTS_PER_CORRECT_ANSWER } from "@/constants/quiz";
import { COLOURS } from "@/constants/theme";
import type { UserProfileDocument } from "@/definitions";

export default function AccountDetails({ user: { email, dateCreated, score } }: {
   user: UserProfileDocument;
}) {
   return (
      <dl className="row">
         <dt className="col-sm-3">Email address</dt>
         <dd className="col-sm-9">{email}</dd>

         <dt className="col-sm-3">Date created</dt>
         <dd className="col-sm-9">
            {DateTime.fromISO(dateCreated).toLocaleString(DateTime.DATETIME_MED_WITH_WEEKDAY)}
         </dd>

         <dt className="col-sm-3">Total points</dt>
         <dd className="col-sm-9">
            {score}
            <PointsInfo/>
         </dd>
      </dl>
   );
}

function PointsInfo() {
   const explanation = (
      <Popover>
         <Popover.Body className="fs-6">
            Every correct question or cloze blank answered will earn you{" "}
            <strong>{POINTS_PER_CORRECT_ANSWER}</strong> points.
         </Popover.Body>
      </Popover>
   );

   return (
      <OverlayTrigger overlay={explanation} trigger="click" placement="right">
         <button className="border-0 bg-transparent p-0 ms-1">
            <Info size={17} strokeWidth={3} color={COLOURS.mutedIcon}/>
         </button>
      </OverlayTrigger>
   );
}
