import React from "react";
import Col from "react-bootstrap/Col";
import Row from "react-bootstrap/Row";

export default function PageHeading({ children }: { children: React.ReactNode }) {
   return (
      <Row className="my-3">
         <Col>
            <h5 className="m-0 text-center">{children}</h5>
         </Col>
      </Row>
   );
}
