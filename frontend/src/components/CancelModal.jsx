import { useState } from "react"
import Modal from "./Modal.jsx"

export default function CancelModal({ isOpen, onClose, onConfirm, prescriptionId, patientName }) {
  const [reason, setReason] = useState("")
  const [error, setError] = useState("")

  function handleSubmit(e) {
    e.preventDefault()
    const cleanReason = reason.trim()
    if (!cleanReason) {
      setError("A clinical cancellation reason is mandatory to maintain medical audit records.")
      return
    }
    onConfirm(prescriptionId, cleanReason)
    setReason("")
    setError("")
    onClose()
  }

  function handleClose() {
    setReason("")
    setError("")
    onClose()
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Cancel Prescription"
      subtitle={`Prescription ID: ${prescriptionId} · Patient: ${patientName || "Assigned Patient"}`}
      maxWidth="520px"
    >
      <form onSubmit={handleSubmit} className="cancel-form">
        <div className="warning-callout">
          <strong>Medical Record Audit Rule:</strong>
          <p>
            Cancelling will append a cancellation version to this prescription record. The earlier
            versions and full history remain permanently visible. <strong>Cancelled prescriptions cannot be reactivated or deleted.</strong>
          </p>
        </div>

        <label className="form-field">
          <span className="field-label">
            Clinical Cancellation Reason <span className="required-mark">*</span>
          </span>
          <textarea
            value={reason}
            onChange={(e) => {
              setReason(e.target.value)
              if (error) setError("")
            }}
            placeholder="e.g., Patient reported allergic reaction; therapy discontinued and replaced."
            rows={4}
            className={error ? "input-error" : ""}
            autoFocus
          />
          {error ? <span className="field-error-text">{error}</span> : null}
        </label>

        <div className="modal-actions">
          <button type="button" className="secondary-button" onClick={handleClose}>
            Back (Keep Active)
          </button>
          <button type="submit" className="action-btn action-btn-danger">
            Confirm Cancellation
          </button>
        </div>
      </form>
    </Modal>
  )
}
