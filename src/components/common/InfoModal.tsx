"use client";

import React from "react";
import Modal from "react-bootstrap/Modal";

export default function InfoModal({ title, isShown, onHide, children }: {
   title: string;
   isShown: boolean;
   onHide: () => void;
   children: React.ReactNode;
}) {
   return (
      <Modal size="lg" centered show={isShown} onHide={onHide}>
         <Modal.Header closeButton>
            <Modal.Title className="fs-5">{title}</Modal.Title>
         </Modal.Header>
         <Modal.Body>{children}</Modal.Body>
      </Modal>
   );
}
