import { useEffect, useRef } from 'react';
import Modal from './Modal.jsx';

/**
 * ConfirmDialog - the bonus "reusable confirmation modal for destructive
 * actions". It is built on the portalled Modal and focuses the Cancel button
 * with a ref as soon as it opens, so pressing Enter by accident does not
 * delete anything.
 */
export default function ConfirmDialog({
  open,
  title = 'Are you sure?',
  message,
  confirmLabel = 'Delete',
  busyLabel = 'Deleting...',
  busy = false,
  onConfirm,
  onCancel,
}) {
  const cancelRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const timer = setTimeout(() => cancelRef.current?.focus(), 60);
    return () => clearTimeout(timer);
  }, [open]);

  return (
    <Modal open={open} title={title} onClose={busy ? () => {} : onCancel} size="sm" closeOnBackdrop={!busy}>
      <p className="confirm__message">{message}</p>
      <div className="confirm__actions">
        <button ref={cancelRef} type="button" className="btn btn--ghost" onClick={onCancel} disabled={busy}>
          Cancel
        </button>
        <button type="button" className="btn btn--danger" onClick={onConfirm} disabled={busy}>
          {busy ? busyLabel : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
