import Modal from "./Modal.jsx"

export default function ConfirmationDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = "Confirm",
  confirmVariant = "primary", // "primary" | "danger" | "success"
  cancelLabel = "Cancel",
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth="480px">
      <div className="confirmation-content">
        <p className="confirmation-message">{message}</p>
        <div className="modal-actions">
          <button type="button" className="secondary-button" onClick={onClose}>
            {cancelLabel}
          </button>
          <button
            type="button"
            className={`action-btn action-btn-${confirmVariant}`}
            onClick={() => {
              onConfirm()
              onClose()
            }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  )
}
