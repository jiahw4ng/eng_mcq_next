"use client";

import React from "react";
import Button from "react-bootstrap/Button";
import Modal from "react-bootstrap/Modal";

export default function ConfirmModal({ title, confirmLabel, isShown, onConfirm, onCancel, children }: {
   title: string;
   confirmLabel: string;
   isShown: boolean;
   onConfirm: () => void;
   onCancel: () => void;
   children: React.ReactNode;
}) {
   return (
      <Modal size="lg" centered show={isShown} onHide={onCancel} backdrop="static">
         <Modal.Header>
            <Modal.Title className="fs-5">{title}</Modal.Title>
         </Modal.Header>
         <Modal.Body>
            <p className="text-center mb-3">{children}</p>
            <div className="d-flex justify-content-center gap-3">
               <Button variant="light" onClick={onConfirm}>{confirmLabel}</Button>
               <Button variant="danger" onClick={onCancel}>Cancel</Button>
            </div>
         </Modal.Body>
      </Modal>
   );
}
