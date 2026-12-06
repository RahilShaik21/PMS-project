import { useState, useMemo } from "react"
import { calculateAge, doctorName, formatDate } from "../data/demoData.js"

export default function PatientsPage({
  user,
  patients, // list of patients visible to this role
  onOpenAddModal,
  onOpenEditModal,
  onOpenProvisionModal,
  onNavigateToPrescriptionsForPatient,
  onCreatePrescriptionForPatient,
}) {
  const [searchQuery, setSearchQuery] = useState("")

  const isAdmin = user.role === "Admin"
  const isDoctor = user.role === "Doctor"
  const isPatient = user.role === "Patient"

  // Filter patients by name or ID
  const filteredPatients = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return patients
    return patients.filter((p) => {
      const matchName = p.name.toLowerCase().includes(q)
      const matchId = String(p.id || "").toLowerCase().includes(q)
      const matchEmail = (p.email || "").toLowerCase().includes(q)
      const matchPhone = (p.phone || "").toLowerCase().includes(q)
      return matchName || matchId || matchEmail || matchPhone
    })
  }, [patients, searchQuery])

  // If user is a Patient, display only their own demographic profile card
  if (isPatient) {
    const me = patients[0] || {
      id: "p-jordan",
      name: "Jordan Hale",
      dateOfBirth: "1994-03-12",
      phone: "+1 (555) 012-4491",
      email: "jordan.hale@email.com",
      assignedDoctorId: "u-doc-priya",
      accountStatus: "Active",
      address: "142 Maple Street, Springfield",
    }

    return (
      <div className="page-container patients-page">
        <header className="page-header-row">
          <div>
            <span className="eyebrow-text">Patient Demographics</span>
            <h1 className="page-main-heading">My Patient Profile</h1>
            <p className="page-intro-desc">
              Your registered demographic record on file at PMS Medical Clinic.
            </p>
          </div>
        </header>

        <div className="info-callout">
          <strong>Privacy Boundary:</strong> Patients do not have access to the general patient directory.
          You are viewing only your own verified registration details.
        </div>

        <div className="panel-card patient-profile-card">
          <div className="profile-card-header">
            <div className="patient-avatar" aria-hidden="true">
              {me.name.charAt(0)}
            </div>
            <div>
              <h2 className="patient-card-name">{me.name}</h2>
              <p className="patient-card-sub">
                Record ID: <strong>{me.id}</strong> · Status:{" "}
                <span className="status-pill-active">{me.accountStatus || "Active"}</span>
              </p>
            </div>
          </div>

          <div className="demographics-grid">
            <div className="demo-field">
              <span className="demo-label">Date of Birth</span>
              <span className="demo-value">{formatDate(me.dateOfBirth)}</span>
            </div>
            <div className="demo-field">
              <span className="demo-label">Calculated Age</span>
              <span className="demo-value">{calculateAge(me.dateOfBirth)}</span>
            </div>
            <div className="demo-field">
              <span className="demo-label">Phone Contact</span>
              <span className="demo-value">{me.phone || "—"}</span>
            </div>
            <div className="demo-field">
              <span className="demo-label">Email Address</span>
              <span className="demo-value">{me.email || "—"}</span>
            </div>
            <div className="demo-field">
              <span className="demo-label">Assigned Attending Doctor</span>
              <span className="demo-value font-semibold">
                {doctorName(me.assignedDoctorId)}
              </span>
            </div>
            <div className="demo-field">
              <span className="demo-label">Residential Address</span>
              <span className="demo-value">{me.address || "142 Maple St, Springfield"}</span>
            </div>
          </div>

          <div className="patient-card-footer">
            <p className="footer-notice">
              To update phone, address, or emergency contacts, please speak with Clinic Administration.
            </p>
          </div>
        </div>
      </div>
    )
  }

  // Admin and Doctor view
  return (
    <div className="page-container patients-page">
      <header className="page-header-row">
        <div>
          <span className="eyebrow-text">
            {isAdmin ? "Clinic Registry" : "Assigned Caseload"}
          </span>
          <h1 className="page-main-heading">
            {isAdmin ? "Patient Accounts Management" : "My Assigned Patients"}
          </h1>
          <p className="page-intro-desc">
            {isAdmin
              ? "Administrators can review patient demographics, register new patients, and edit records. Medical instructions are read-only."
              : "Attending physicians see only patients assigned to their direct clinical care."}
          </p>
        </div>

        {isAdmin ? (
          <div className="admin-header-actions">
            <button
              type="button"
              className="secondary-button btn-with-icon"
              onClick={onOpenProvisionModal}
              title="Provision a new Doctor or Patient account with credentials"
            >
              <span aria-hidden="true">🔑</span>
              <span>Provision User Account</span>
            </button>
            <button
              type="button"
              className="action-btn action-btn-primary btn-with-icon"
              onClick={onOpenAddModal}
            >
              <span aria-hidden="true">+</span>
              <span>Register Patient</span>
            </button>
          </div>
        ) : null}
      </header>

      {/* SEARCH AND FILTER BAR */}
      <div className="table-controls-bar">
        <div className="search-input-wrapper">
          <span className="search-icon" aria-hidden="true">🔍</span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by patient name, ID (e.g. p-jordan), or phone..."
            aria-label="Search patients"
          />
          {searchQuery ? (
            <button
              type="button"
              className="clear-search-btn"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
            >
              ✕
            </button>
          ) : null}
        </div>

        <div className="search-count-pill">
          Showing {filteredPatients.length} of {patients.length} patients
        </div>
      </div>

      {/* PATIENTS TABLE */}
      {filteredPatients.length === 0 ? (
        <div className="empty-state-box">
          <div className="empty-icon" aria-hidden="true">👥</div>
          <h3>No patients matching "{searchQuery}"</h3>
          <p>
            No patient accounts matched your search keyword. Check the spelling or clear the
            search box.
          </p>
          <button
            type="button"
            className="secondary-button"
            onClick={() => setSearchQuery("")}
          >
            Clear Search Filter
          </button>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="medical-table">
            <thead>
              <tr>
                <th>Patient ID</th>
                <th>Full Name</th>
                <th>Age / DOB</th>
                <th>Contact Information</th>
                <th>Assigned Doctor</th>
                <th>Account Status</th>
                <th className="th-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredPatients.map((patient) => {
                const ageStr = calculateAge(patient.dateOfBirth)
                return (
                  <tr key={patient.id}>
                    <td className="td-code">
                      <strong>{patient.id}</strong>
                    </td>
                    <td>
                      <div className="patient-name-block">
                        <strong className="patient-name-text">{patient.name}</strong>
                        {patient.address ? (
                          <span className="patient-address-text">{patient.address}</span>
                        ) : null}
                      </div>
                    </td>
                    <td>
                      <div>
                        <strong>{ageStr}</strong>
                        <span className="td-sub-dob">DOB: {formatDate(patient.dateOfBirth)}</span>
                      </div>
                    </td>
                    <td>
                      <div className="contact-col">
                        <span>📞 {patient.phone || "—"}</span>
                        <span className="contact-email">✉ {patient.email || "—"}</span>
                      </div>
                    </td>
                    <td>
                      <span className="doctor-badge">
                        {doctorName(patient.assignedDoctorId)}
                      </span>
                    </td>
                    <td>
                      <span className="status-pill-active">
                        {patient.accountStatus || "Active"}
                      </span>
                    </td>
                    <td className="td-actions">
                      <div className="table-action-group">
                        {isAdmin ? (
                          <button
                            type="button"
                            className="btn-link"
                            onClick={() => onOpenEditModal(patient)}
                            title="Edit demographic details"
                          >
                            Edit
                          </button>
                        ) : null}

                        {isDoctor ? (
                          <>
                            <button
                              type="button"
                              className="btn-link"
                              onClick={() => onNavigateToPrescriptionsForPatient(patient.id)}
                              title="Filter prescriptions for this patient"
                            >
                              Prescriptions
                            </button>
                            <button
                              type="button"
                              className="btn-subtle"
                              onClick={() => onCreatePrescriptionForPatient(patient.id)}
                              title="Write a new prescription for this patient"
                            >
                              + Prescribe
                            </button>
                          </>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
