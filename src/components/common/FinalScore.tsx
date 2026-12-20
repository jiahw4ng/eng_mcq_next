import React from "react";

export default function FinalScore({ children }: { children: React.ReactNode }) {
   return (
      <p className="fs-5 border border-4 rounded-4 p-3 border-warning fw-bold mx-auto">
         {children}
      </p>
   );
}
