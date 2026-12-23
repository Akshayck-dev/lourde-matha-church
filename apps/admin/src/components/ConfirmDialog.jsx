import Modal from './Modal';

// Short destructive confirmation, built on the shared Modal so it gets
// the same portal, ESC / backdrop close, focus trap, focus return, and
// scroll lock as the form dialogs. `error` (a failed delete) renders
// inside the dialog, next to the actions — not on the page behind it.
export default function ConfirmDialog({
  title,
  message,
  confirmLabel = 'Delete',
  onConfirm,
  onCancel,
  busy,
  error,
}) {
  return (
    <Modal
      title={title}
      onClose={onCancel}
      size="confirm"
      role="alertdialog"
      busy={busy}
      footer={
        <>
          <button type="button" className="btn" onClick={onCancel} disabled={busy}>
            Cancel
          </button>
          <button type="button" className="btn btn-danger" onClick={onConfirm} disabled={busy}>
            {busy ? 'Deleting…' : confirmLabel}
          </button>
        </>
      }
    >
      <p className="modal-body">{message}</p>
      {error ? <div className="alert alert-error">{error}</div> : null}
    </Modal>
  );
}
