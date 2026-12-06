import { useState, useEffect } from "react"
import Modal from "./Modal.jsx"
import { doctors } from "../data/demoData.js"

export default function AccountProvisioningModal({
  isOpen,
  onClose,
  onProvision, // async (accountData) => void
  doctorList = doctors,
}) {
  if (!isOpen) return null

  return (
    <AccountProvisioningDialog
      isOpen={isOpen}
      onClose={onClose}
      onProvision={onProvision}
      doctorList={doctorList}
    />
  )
}

function AccountProvisioningDialog({ isOpen, onClose, onProvision, doctorList }) {
  const [role, setRole] = useState("Doctor") // "Doctor" | "Patient"
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")

  // Doctor specific
  const [specialty, setSpecialty] = useState("Internal Medicine")
  const [department, setDepartment] = useState("Department of Internal Medicine")
  const [licenseNumber, setLicenseNumber] = useState("")

  // Patient specific
  const [dateOfBirth, setDateOfBirth] = useState("")
  const [address, setAddress] = useState("")
  const [assignedDoctorId, setAssignedDoctorId] = useState(doctorList[0]?.id || "")

  useEffect(() => {
    if (!assignedDoctorId && doctorList.length > 0) {
      setAssignedDoctorId(doctorList[0].id)
    }
  }, [doctorList, assignedDoctorId])

  // Security option
  const [provisionMethod, setProvisionMethod] = useState("tempPassword") // "tempPassword" | "inviteToken"

  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submissionSuccess, setSubmissionSuccess] = useState(null)

  function validate() {
    const errs = {}
    if (!name.trim()) errs.name = "Full name is required."

    const cleanEmail = email.trim().toLowerCase()
    if (!cleanEmail) {
      errs.email = "Email address is required."
    } else if (!cleanEmail.includes("@") || !cleanEmail.includes(".")) {
      errs.email = "Please enter a valid email address."
    }

    if (!phone.trim()) errs.phone = "Contact phone number is required."

    if (role === "Doctor") {
      if (!specialty.trim()) errs.specialty = "Medical specialty is required."
      if (!department.trim()) errs.department = "Clinical department is required."
      if (!licenseNumber.trim()) errs.licenseNumber = "Medical license number is required."
    } else if (role === "Patient") {
      if (!dateOfBirth) {
        errs.dateOfBirth = "Date of birth is required."
      } else {
        const birth = new Date(dateOfBirth)
        if (birth > new Date()) errs.dateOfBirth = "Date of birth cannot be in the future."
      }
      if (!address.trim()) errs.address = "Residential address is required."
      if (!assignedDoctorId) errs.assignedDoctorId = "An assigned attending physician is required."
    }

    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!validate()) return

    setIsSubmitting(true)
    try {
      // Generate secure initial temporary password or invitation token
      const randomSuffix = Math.floor(1000 + Math.random() * 9000)
      const generatedTempPassword = `Temp-${randomSuffix}!`
      const inviteToken = `inv_${Math.random().toString(36).slice(2, 10)}`

      const accountPayload = {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        role,
        provisionMethod,
        tempPassword: generatedTempPassword,
        inviteToken,
        mustChangePassword: true,
      }

      if (role === "Doctor") {
        accountPayload.specialty = specialty.trim()
        accountPayload.department = department.trim()
        accountPayload.title = `Attending Physician - ${specialty.trim()}`
        accountPayload.licenseNumber = licenseNumber.trim()
        accountPayload.id = `u-doc-${name.trim().toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 8)}`
        accountPayload.note = `Provisioned attending physician in ${specialty.trim()}.`
      } else {
        accountPayload.dateOfBirth = dateOfBirth
        accountPayload.address = address.trim()
        accountPayload.assignedDoctorId = assignedDoctorId
        accountPayload.patientId = `p-${name.trim().toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 8)}`
        accountPayload.id = `u-pat-${name.trim().toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 8)}`
        accountPayload.title = "Registered Patient"
        accountPayload.accountStatus = "Active"
        accountPayload.note = "Registered clinic outpatient."
      }

      await onProvision(accountPayload)

      setSubmissionSuccess({
        role,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        method: provisionMethod,
        tempPassword: generatedTempPassword,
        inviteToken,
      })
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        form: err.message || "Failed to provision account.",
      }))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={submissionSuccess ? "Account Provisioned Successfully" : "Provision New Clinical Account"}
      subtitle={
        submissionSuccess
          ? `Administrative setup completed for ${submissionSuccess.name}`
          : "Authorized Administrator Provisioning: Create verified Doctor or Patient accounts"
      }
      maxWidth="640px"
    >
      {submissionSuccess ? (
        <div className="provision-success-view">
          <div className="success-banner-box">
            <span className="success-check-icon" aria-hidden="true">✓</span>
            <div>
              <h3>Account Created in Registry</h3>
              <p>
                <strong>{submissionSuccess.name}</strong> ({submissionSuccess.role}) has been
                registered in the system directory with email <code>{submissionSuccess.email}</code>.
              </p>
            </div>
          </div>

          <div className="credential-notice-box">
            <h4>Initial Authentication Credentials</h4>
            <p>
              {submissionSuccess.method === "tempPassword"
                ? "A one-time temporary password was generated for secure hand-off:"
                : "An account activation invitation token was created for user onboarding:"}
            </p>
            <div className="temp-credential-pill">
              <code>
                {submissionSuccess.method === "tempPassword"
                  ? submissionSuccess.tempPassword
                  : `Invitation Token: ${submissionSuccess.inviteToken}`}
              </code>
            </div>
            <p className="credential-security-warning">
              <strong>Security Rule:</strong> The user will be required to establish a strong, private password on their initial login. Never transmit passwords via unsecured channels.
            </p>
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="action-btn action-btn-primary"
              onClick={onClose}
            >
              Done & Return to Registry
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="provision-account-form">
          {errors.form ? (
            <div className="login-error-alert" role="alert">
              <span>⚠️</span>
              <p>{errors.form}</p>
            </div>
          ) : null}

          {/* Role selector for Admin */}
          <div className="form-field">
            <span className="field-label">
              Select Role to Provision <span className="required-mark">*</span>
            </span>
            <div className="role-toggle-options" role="radiogroup" aria-label="Role to provision">
              <label className={`role-pill-label ${role === "Doctor" ? "selected" : ""}`}>
                <input
                  type="radio"
                  name="provisionRole"
                  value="Doctor"
                  checked={role === "Doctor"}
                  onChange={() => setRole("Doctor")}
                />
                <span>🩺 Attending Doctor / Physician</span>
              </label>

              <label className={`role-pill-label ${role === "Patient" ? "selected" : ""}`}>
                <input
                  type="radio"
                  name="provisionRole"
                  value="Patient"
                  checked={role === "Patient"}
                  onChange={() => setRole("Patient")}
                />
                <span>👤 Patient / Outpatient</span>
              </label>
            </div>
          </div>

          {/* Common fields */}
          <div className="form-grid-2">
            <label className="form-field">
              <span className="field-label">
                Full Legal Name <span className="required-mark">*</span>
              </span>
              <input
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value)
                  if (errors.name) setErrors((prev) => ({ ...prev, name: "" }))
                }}
                placeholder={role === "Doctor" ? "e.g. Dr. Arthur Wright, MD" : "e.g. Sarah Jenkins"}
                className={errors.name ? "input-error" : ""}
              />
              {errors.name ? <span className="field-error-text">{errors.name}</span> : null}
            </label>

            <label className="form-field">
              <span className="field-label">
                Official Email Address <span className="required-mark">*</span>
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  if (errors.email) setErrors((prev) => ({ ...prev, email: "" }))
                }}
                placeholder={role === "Doctor" ? "doctor@pms-clinic.org" : "patient@email.com"}
                className={errors.email ? "input-error" : ""}
              />
              {errors.email ? <span className="field-error-text">{errors.email}</span> : null}
            </label>
          </div>

          <div className="form-grid-2">
            <label className="form-field">
              <span className="field-label">
                Primary Contact Number <span className="required-mark">*</span>
              </span>
              <input
                type="tel"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value)
                  if (errors.phone) setErrors((prev) => ({ ...prev, phone: "" }))
                }}
                placeholder="+1 (555) 000-0000"
                className={errors.phone ? "input-error" : ""}
              />
              {errors.phone ? <span className="field-error-text">{errors.phone}</span> : null}
            </label>

            {role === "Doctor" ? (
              <label className="form-field">
                <span className="field-label">
                  Medical License Number <span className="required-mark">*</span>
                </span>
                <input
                  type="text"
                  value={licenseNumber}
                  onChange={(e) => {
                    setLicenseNumber(e.target.value)
                    if (errors.licenseNumber) setErrors((prev) => ({ ...prev, licenseNumber: "" }))
                  }}
                  placeholder="e.g. MED-774092"
                  className={errors.licenseNumber ? "input-error" : ""}
                />
                {errors.licenseNumber ? (
                  <span className="field-error-text">{errors.licenseNumber}</span>
                ) : null}
              </label>
            ) : (
              <label className="form-field">
                <span className="field-label">
                  Date of Birth <span className="required-mark">*</span>
                </span>
                <input
                  type="date"
                  value={dateOfBirth}
                  onChange={(e) => {
                    setDateOfBirth(e.target.value)
                    if (errors.dateOfBirth) setErrors((prev) => ({ ...prev, dateOfBirth: "" }))
                  }}
                  className={errors.dateOfBirth ? "input-error" : ""}
                />
                {errors.dateOfBirth ? (
                  <span className="field-error-text">{errors.dateOfBirth}</span>
                ) : null}
              </label>
            )}
          </div>

          {/* Doctor specific fields */}
          {role === "Doctor" ? (
            <div className="form-grid-2">
              <label className="form-field">
                <span className="field-label">
                  Medical Specialty <span className="required-mark">*</span>
                </span>
                <input
                  type="text"
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value)}
                  placeholder="e.g. Cardiology, Pediatrics"
                />
              </label>

              <label className="form-field">
                <span className="field-label">
                  Clinical Department <span className="required-mark">*</span>
                </span>
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  placeholder="e.g. Outpatient Primary Care"
                />
              </label>
            </div>
          ) : null}

          {/* Patient specific fields */}
          {role === "Patient" ? (
            <div className="form-grid-2">
              <label className="form-field">
                <span className="field-label">
                  Assigned Attending Doctor <span className="required-mark">*</span>
                </span>
                <select
                  value={assignedDoctorId}
                  onChange={(e) => setAssignedDoctorId(e.target.value)}
                >
                  {doctorList.map((doc) => (
                    <option key={doc.id} value={doc.id}>
                      {doc.name} ({doc.specialty})
                    </option>
                  ))}
                </select>
              </label>

              <label className="form-field">
                <span className="field-label">
                  Residential Address <span className="required-mark">*</span>
                </span>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => {
                    setAddress(e.target.value)
                    if (errors.address) setErrors((prev) => ({ ...prev, address: "" }))
                  }}
                  placeholder="Street Address, City"
                  className={errors.address ? "input-error" : ""}
                />
                {errors.address ? (
                  <span className="field-error-text">{errors.address}</span>
                ) : null}
              </label>
            </div>
          ) : null}

          {/* Initial Credential Mechanism */}
          <div className="credential-policy-block">
            <span className="field-label">Account Onboarding & Initial Credentials</span>
            <div className="credential-options">
              <label className="radio-label-inline">
                <input
                  type="radio"
                  name="provisionMethod"
                  value="tempPassword"
                  checked={provisionMethod === "tempPassword"}
                  onChange={() => setProvisionMethod("tempPassword")}
                />
                <span>Generate Secure One-Time Temporary Password</span>
              </label>

              <label className="radio-label-inline">
                <input
                  type="radio"
                  name="provisionMethod"
                  value="inviteToken"
                  checked={provisionMethod === "inviteToken"}
                  onChange={() => setProvisionMethod("inviteToken")}
                />
                <span>Issue Secure Account Invitation Link / Token</span>
              </label>
            </div>
            <p className="credential-help-text">
              User will be flagged with <code>mustChangePassword: true</code> and prompted to establish
              their personal password upon logging in.
            </p>
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="action-btn action-btn-primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Provisioning..." : `Provision ${role} Account`}
            </button>
          </div>
        </form>
      )}
    </Modal>
  )
}
