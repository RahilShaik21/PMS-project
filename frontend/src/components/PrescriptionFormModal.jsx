import { useState } from "react"
import Modal from "./Modal.jsx"

export default function PrescriptionFormModal({
  isOpen,
  onClose,
  onSubmit,
  mode = "create",
  doctorPatients = [],
  initialPrescription = null,
}) {
  if (!isOpen) return null

  return (
    <PrescriptionFormDialog
      isOpen={isOpen}
      onClose={onClose}
      onSubmit={onSubmit}
      mode={mode}
      doctorPatients={doctorPatients}
      initialPrescription={initialPrescription}
    />
  )
}

function PrescriptionFormDialog({
  isOpen,
  onClose,
  onSubmit,
  mode,
  doctorPatients,
  initialPrescription,
}) {
  const isAmend = mode === "amend"
  const isEditDraft = mode === "edit-draft"

  const defaultValues = (() => {
    if ((isEditDraft || isAmend) && initialPrescription) {
      const latestVer =
        initialPrescription.versions[initialPrescription.versions.length - 1]
      const item = latestVer?.items?.[0] || {}

      return {
        patientId: initialPrescription.patientId || "",
        diagnosis: latestVer?.diagnosis || initialPrescription.diagnosis || "",
        medicationName: item.name || "",
        strength: item.strength || "",
        dosage: item.dosage || "",
        frequency: item.frequency || "",
        duration: item.duration || "",
        instructions: item.instructions || "",
        amendmentNote: "",
      }
    }
    return {
      patientId: initialPrescription?.patientId || doctorPatients[0]?.id || "",
      diagnosis: "",
      medicationName: "",
      strength: "",
      dosage: "1 tablet",
      frequency: "Once daily",
      duration: "7 days",
      instructions: "Take with water after meals.",
      amendmentNote: "",
    }
  })()

  const [formData, setFormData] = useState(defaultValues)
  const [errors, setErrors] = useState({})

  function handleChange(field, value) {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }))
    }
  }

  function validate() {
    const errs = {}
    if (!formData.patientId) {
      errs.patientId = "Please select an assigned patient."
    }
    if (!formData.diagnosis.trim()) {
      errs.diagnosis = "Clinical diagnosis is required."
    }
    if (!formData.medicationName.trim()) {
      errs.medicationName = "Medication name is required."
    }
    if (!formData.strength.trim()) {
      errs.strength = "Strength (e.g., 500 mg) is required."
    }
    if (!formData.dosage.trim()) {
      errs.dosage = "Dosage (e.g., 1 tablet, 2 puffs) is required."
    }
    if (!formData.frequency.trim()) {
      errs.frequency = "Frequency is required."
    }
    if (!formData.duration.trim()) {
      errs.duration = "Duration (e.g., 7 days) is required."
    }
    if (isAmend && !formData.amendmentNote.trim()) {
      errs.amendmentNote = "A reason for amendment is mandatory to log this new version."
    }
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  function handleSave(shouldFinalize) {
    if (!validate()) return

    onSubmit(
      {
        ...formData,
        id: initialPrescription?.id,
      },
      shouldFinalize,
    )
    onClose()
  }

  const modalTitle = isAmend
    ? `Amend Prescription: ${initialPrescription?.id} (Creates v${(initialPrescription?.versions?.length || 1) + 1})`
    : isEditDraft
      ? `Edit Draft: ${initialPrescription?.id}`
      : "Create Clinical Prescription"

  const modalSubtitle = isAmend
    ? "Amending preserves earlier versions intact in audit history and creates a new finalized version."
    : isEditDraft
      ? "Adjust clinical fields for this draft before finalization."
      : "Draft or finalize a new prescription for your assigned patient."

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={modalTitle} subtitle={modalSubtitle} maxWidth="680px">
      <div className="prescription-form">
        {isAmend ? (
          <div className="info-callout">
            <strong>Lifecycle Rule:</strong>
            <p>
              Finalized prescriptions cannot be silently modified. This form will generate a new
              version (v{(initialPrescription?.versions?.length || 1) + 1}) with your updated instructions.
            </p>
          </div>
        ) : null}

        <div className="form-grid-2">
          <label className="form-field">
            <span className="field-label">
              Patient <span className="required-mark">*</span>
            </span>
            <select
              value={formData.patientId}
              disabled={isAmend || isEditDraft}
              onChange={(e) => handleChange("patientId", e.target.value)}
              className={errors.patientId ? "input-error" : ""}
            >
              {doctorPatients.length === 0 ? (
                <option value="">No assigned patients available</option>
              ) : (
                doctorPatients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.id})
                  </option>
                ))
              )}
            </select>
            {errors.patientId ? (
              <span className="field-error-text">{errors.patientId}</span>
            ) : null}
          </label>

          <label className="form-field">
            <span className="field-label">
              Clinical Diagnosis <span className="required-mark">*</span>
            </span>
            <input
              type="text"
              value={formData.diagnosis}
              onChange={(e) => handleChange("diagnosis", e.target.value)}
              placeholder="e.g. Acute Pharyngitis"
              className={errors.diagnosis ? "input-error" : ""}
            />
            {errors.diagnosis ? (
              <span className="field-error-text">{errors.diagnosis}</span>
            ) : null}
          </label>
        </div>

        <div className="form-grid-2">
          <label className="form-field">
            <span className="field-label">
              Medication Name <span className="required-mark">*</span>
            </span>
            <input
              type="text"
              value={formData.medicationName}
              onChange={(e) => handleChange("medicationName", e.target.value)}
              placeholder="e.g. Amoxicillin, Lisinopril, Metformin"
              className={errors.medicationName ? "input-error" : ""}
            />
            {errors.medicationName ? (
              <span className="field-error-text">{errors.medicationName}</span>
            ) : null}
          </label>

          <label className="form-field">
            <span className="field-label">
              Strength / Formulation <span className="required-mark">*</span>
            </span>
            <input
              type="text"
              value={formData.strength}
              onChange={(e) => handleChange("strength", e.target.value)}
              placeholder="e.g. 500 mg, 10 mg/ml"
              className={errors.strength ? "input-error" : ""}
            />
            {errors.strength ? (
              <span className="field-error-text">{errors.strength}</span>
            ) : null}
          </label>
        </div>

        <div className="form-grid-3">
          <label className="form-field">
            <span className="field-label">
              Dosage Unit <span className="required-mark">*</span>
            </span>
            <input
              type="text"
              value={formData.dosage}
              onChange={(e) => handleChange("dosage", e.target.value)}
              placeholder="e.g. 1 capsule, 2 puffs"
              className={errors.dosage ? "input-error" : ""}
            />
            {errors.dosage ? <span className="field-error-text">{errors.dosage}</span> : null}
          </label>

          <label className="form-field">
            <span className="field-label">
              Frequency <span className="required-mark">*</span>
            </span>
            <input
              type="text"
              value={formData.frequency}
              onChange={(e) => handleChange("frequency", e.target.value)}
              placeholder="e.g. Twice daily with meals"
              className={errors.frequency ? "input-error" : ""}
            />
            {errors.frequency ? (
              <span className="field-error-text">{errors.frequency}</span>
            ) : null}
          </label>

          <label className="form-field">
            <span className="field-label">
              Duration <span className="required-mark">*</span>
            </span>
            <input
              type="text"
              value={formData.duration}
              onChange={(e) => handleChange("duration", e.target.value)}
              placeholder="e.g. 7 days, 30 days"
              className={errors.duration ? "input-error" : ""}
            />
            {errors.duration ? (
              <span className="field-error-text">{errors.duration}</span>
            ) : null}
          </label>
        </div>

        <label className="form-field">
          <span className="field-label">Patient Instructions & Precautions</span>
          <textarea
            value={formData.instructions}
            onChange={(e) => handleChange("instructions", e.target.value)}
            placeholder="e.g. Take with plenty of fluids. Do not take with antacids. Complete full course."
            rows={2}
          />
        </label>

        {isAmend ? (
          <label className="form-field">
            <span className="field-label">
              Clinical Amendment Reason / Audit Note <span className="required-mark">*</span>
            </span>
            <textarea
              value={formData.amendmentNote}
              onChange={(e) => handleChange("amendmentNote", e.target.value)}
              placeholder="e.g. Dosage increased to 500 mg due to insufficient therapeutic response."
              rows={2}
              className={errors.amendmentNote ? "input-error" : ""}
            />
            {errors.amendmentNote ? (
              <span className="field-error-text">{errors.amendmentNote}</span>
            ) : null}
          </label>
        ) : null}

        <div className="modal-actions">
          <button type="button" className="secondary-button" onClick={onClose}>
            Cancel
          </button>

          {!isAmend ? (
            <button
              type="button"
              className="action-btn action-btn-secondary"
              onClick={() => handleSave(false)}
            >
              {isEditDraft ? "Save Draft Changes" : "Save as Draft"}
            </button>
          ) : null}

          <button
            type="button"
            className="action-btn action-btn-primary"
            onClick={() => handleSave(true)}
          >
            {isAmend
              ? "Confirm & Finalize Amendment"
              : isEditDraft
                ? "Finalize Prescription"
                : "Finalize Immediately"}
          </button>
        </div>
      </div>
    </Modal>
  )
}
