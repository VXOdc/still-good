"use client";

import { useEffect, useRef } from "react";

type Props = {
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmDialog({ title, description, confirmLabel, onConfirm, onCancel }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const cancelActionRef = useRef(onCancel);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    cancelActionRef.current = onCancel;
  }, [onCancel]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialog.showModal();
    cancelRef.current?.focus();
    const handleCancel = (event: Event) => {
      event.preventDefault();
      cancelActionRef.current();
    };
    dialog.addEventListener("cancel", handleCancel);
    return () => {
      dialog.removeEventListener("cancel", handleCancel);
      if (dialog.open) dialog.close();
      window.requestAnimationFrame(() => {
        const previous = previousFocusRef.current;
        if (previous?.isConnected) previous.focus();
        else document.querySelector<HTMLElement>(".kitchen-panel-header h2, #main-content")?.focus({ preventScroll: true });
      });
    };
  }, []);

  return <dialog ref={dialogRef} className="confirm-dialog" aria-labelledby="confirm-dialog-title" aria-describedby="confirm-dialog-description">
    <h2 id="confirm-dialog-title">{title}</h2>
    <p id="confirm-dialog-description">{description}</p>
    <div className="confirm-dialog-actions">
      <button ref={cancelRef} className="button button-outline" type="button" onClick={onCancel}>Cancel</button>
      <button className="button button-danger" type="button" onClick={onConfirm}>{confirmLabel}</button>
    </div>
  </dialog>;
}
