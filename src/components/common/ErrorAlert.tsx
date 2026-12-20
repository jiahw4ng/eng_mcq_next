"use client";

import Alert from "react-bootstrap/Alert";
import Container from "react-bootstrap/Container";

export default function ErrorAlert({ message }: { message: string }) {
   return (
      <Container className="mt-3">
         <Alert variant="danger" className="fw-bold">{message}</Alert>
      </Container>
   );
}
