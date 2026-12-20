"use client";

import React from "react";
import Modal from "react-bootstrap/Modal";

export default function InfoModal({ title, isShown, onHide, footer, children }: {
   title: string;
   isShown: boolean;
   // the modal cannot be closed by the user if this is omitted
   onHide?: () => void;
   footer?: React.ReactNode;
   children: React.ReactNode;
}) {
   const isClosable = onHide !== undefined;

   return (
      <Modal
         size="lg"
         centered
         show={isShown}
         onHide={onHide}
         backdrop={isClosable || "static"}
         keyboard={isClosable}
      >
         <Modal.Header closeButton={isClosable}>
            <Modal.Title className="fs-5">{title}</Modal.Title>
         </Modal.Header>
         <Modal.Body>{children}</Modal.Body>
         {footer && <Modal.Footer className="justify-content-center">{footer}</Modal.Footer>}
      </Modal>
   );
}
