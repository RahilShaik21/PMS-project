import { useState } from "react"
import Modal from "./Modal.jsx"
import { doctors } from "../data/demoData.js"

export default function PatientFormModal({
  isOpen,
  onClose,
  onSubmit,
  patientToEdit = null,
  doctorList = doctors,
}) {
  if (!isOpen) return null

  return (
    <PatientFormDialog
      isOpen={isOpen}
      onClose={onClose}
      onSubmit={onSubmit}
      patientToEdit={patientToEdit}
      doctorList={doctorList}
    />
  )
}

function PatientFormDialog({ isOpen, onClose, onSubmit, patientToEdit, doctorList }) {
  const isEditing = Boolean(patientToEdit)

  const [formData, setFormData] = useState({
    id: patientToEdit?.id,
    name: patientToEdit?.name || "",
    dateOfBirth: patientToEdit?.dateOfBirth || "",
    phone: patientToEdit?.phone || "",
    email: patientToEdit?.email || "",
    address: patientToEdit?.address || "",
    assignedDoctorId: patientToEdit?.assignedDoctorId || doctorList[0]?.id || "",
  })

  const [errors, setErrors] = useState({})

  function handleChange(field, value) {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }))
    }
  }

  function validate() {
    const errs = {}
    if (!formData.name.trim()) {
      errs.name = "Patient full name is required."
    }
    if (!formData.dateOfBirth) {
      errs.dateOfBirth = "Date of birth is required."
    } else {
      const birth = new Date(formData.dateOfBirth)
      const now = new Date()
      if (birth > now) {
        errs.dateOfBirth = "Date of birth cannot be in the future."
      }
    }
    if (!formData.phone.trim()) {
      errs.phone = "Phone contact is required."
    }
    if (!formData.email.trim()) {
      errs.email = "Email address is required."
    } else if (!formData.email.includes("@")) {
      errs.email = "Please enter a valid email address."
    }
    if (!formData.assignedDoctorId) {
      errs.assignedDoctorId = "An assigned doctor must be selected."
    }
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!validate()) return

    onSubmit({
      ...formData,
      id: patientToEdit ? patientToEdit.id : undefined,
    })
    onClose()
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? `Edit Demographic Details: ${patientToEdit?.name}` : "Register New Demonstration Patient"}
      subtitle={
        isEditing
          ? `Patient ID: ${patientToEdit?.id} · Updates persist in current browser session.`
          : "Administrative demographic intake. Patient will be visible to clinic staff."
      }
      maxWidth="620px"
    >
      <form onSubmit={handleSubmit} className="patient-form">
        <div className="form-grid-2">
          <label className="form-field">
            <span className="field-label">
              Patient Full Name <span className="required-mark">*</span>
            </span>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => handleChange("name", e.target.value)}
              placeholder="e.g. Eleanor Vance"
              className={errors.name ? "input-error" : ""}
            />
            {errors.name ? <span className="field-error-text">{errors.name}</span> : null}
          </label>

          <label className="form-field">
            <span className="field-label">
              Date of Birth <span className="required-mark">*</span>
            </span>
            <input
              type="date"
              value={formData.dateOfBirth}
              onChange={(e) => handleChange("dateOfBirth", e.target.value)}
              className={errors.dateOfBirth ? "input-error" : ""}
            />
            {errors.dateOfBirth ? (
              <span className="field-error-text">{errors.dateOfBirth}</span>
            ) : null}
          </label>
        </div>

        <div className="form-grid-2">
          <label className="form-field">
            <span className="field-label">
              Phone Number <span className="required-mark">*</span>
            </span>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => handleChange("phone", e.target.value)}
              placeholder="+1 (555) 000-0000"
              className={errors.phone ? "input-error" : ""}
            />
            {errors.phone ? <span className="field-error-text">{errors.phone}</span> : null}
          </label>

          <label className="form-field">
            <span className="field-label">
              Email Address <span className="required-mark">*</span>
            </span>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => handleChange("email", e.target.value)}
              placeholder="patient@example.com"
              className={errors.email ? "input-error" : ""}
            />
            {errors.email ? <span className="field-error-text">{errors.email}</span> : null}
          </label>
        </div>

        <div className="form-grid-2">
          <label className="form-field">
            <span className="field-label">
              Assigned Attending Doctor <span className="required-mark">*</span>
            </span>
            <select
              value={formData.assignedDoctorId}
              onChange={(e) => handleChange("assignedDoctorId", e.target.value)}
              className={errors.assignedDoctorId ? "input-error" : ""}
            >
              {doctors.map((doc) => (
                <option key={doc.id} value={doc.id}>
                  {doc.name} ({doc.specialty})
                </option>
              ))}
            </select>
            {errors.assignedDoctorId ? (
              <span className="field-error-text">{errors.assignedDoctorId}</span>
            ) : null}
          </label>

          <label className="form-field">
            <span className="field-label">Residential Address</span>
            <input
              type="text"
              value={formData.address}
              onChange={(e) => handleChange("address", e.target.value)}
              placeholder="Street address, City"
            />
          </label>
        </div>

        <div className="modal-actions">
          <button type="button" className="secondary-button" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="action-btn action-btn-primary">
            {isEditing ? "Save Demographic Changes" : "Create Patient Record"}
          </button>
        </div>
      </form>
    </Modal>
  )
}
