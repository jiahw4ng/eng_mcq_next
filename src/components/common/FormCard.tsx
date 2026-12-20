"use client";

import React from "react";
import Card from "react-bootstrap/Card";
import Col from "react-bootstrap/Col";
import Container from "react-bootstrap/Container";
import Row from "react-bootstrap/Row";

export default function FormCard({ title, children }: {
   title: string;
   children: React.ReactNode;
}) {
   return (
      <Container fluid className="d-flex align-items-center justify-content-center py-3">
         <Row className="w-100 justify-content-center">
            <Col sm={10} md={8} lg={6}>
               <Card className="p-2 p-md-4 shadow-lg border-0 rounded-4">
                  <Card.Body>
                     <Card.Title className="mb-4 text-center">{title}</Card.Title>
                     {children}
                  </Card.Body>
               </Card>
            </Col>
         </Row>
      </Container>
   );
}
