const roleBoundaries = {
  Admin: {
    can: [
      "Review the comprehensive clinic patient directory.",
      "Register new demonstration patient accounts with validated demographics.",
      "Edit demographic details (phone, email, address, doctor) for existing patients.",
      "Audit all clinic prescription records and status summaries.",
      "Monitor administrative logs and regulatory audit trails.",
    ],
    cannot: [
      "Create or edit clinical medication instructions.",
      "Finalize drafts or approve medical prescriptions.",
      "Cancel or discontinue active prescriptions.",
      "Permanently delete prescriptions or medical records.",
    ],
  },
  Doctor: {
    can: [
      "Access caseload of assigned patients.",
      "Create new draft clinical prescriptions for assigned patients.",
      "Edit clinical fields (dosage, frequency, duration, instructions) on drafts.",
      "Finalize drafts to authorize dispensing (creates immutable version).",
      "Amend finalized prescriptions (automatically generates a new version while preserving history).",
      "Cancel active prescriptions with mandatory documented clinical reason.",
    ],
    cannot: [
      "View or prescribe for patients assigned to other attending physicians.",
      "Register new patient accounts or edit clinic demographic databases.",
      "Silently overwrite finalized prescriptions without creating a new version.",
      "Permanently erase prescription records from clinical history.",
    ],
  },
  Patient: {
    can: [
      "View personal active, finalized, and past cancelled prescriptions.",
      "Review detailed medication administration instructions and precautions.",
      "Inspect complete version history for personal prescriptions.",
      "Review personal demographic and contact records on file.",
    ],
    cannot: [
      "Access other patients' profiles or prescription histories.",
      "Create, edit, finalize, amend, or cancel medical prescriptions.",
      "Modify clinic records or doctor assignments.",
    ],
  },
}

export default function ProfilePage({ user, onResetDemoData, onLogout }) {
  const boundaries = roleBoundaries[user.role] || { can: [], cannot: [] }

  return (
    <div className="page-container profile-page">
      <header className="page-header-row">
        <div>
          <span className="eyebrow-text">User Profile & Access Policy</span>
          <h1 className="page-main-heading">{user.name}</h1>
          <p className="page-intro-desc">{user.title}</p>
        </div>
        <div className="profile-header-actions">
          <span className={`role-tag role-tag-${user.role.toLowerCase()}`}>{user.role}</span>
          {onLogout ? (
            <button
              type="button"
              className="secondary-button"
              onClick={onLogout}
              title="End active session"
            >
              Sign Out
            </button>
          ) : null}
        </div>
      </header>

      {/* IDENTITY OVERVIEW PANEL */}
      <section className="panel-card user-identity-card">
        <div className="profile-identity-header">
          <div className="profile-avatar" aria-hidden="true">
            {user.name.charAt(0)}
          </div>
          <div>
            <h2 className="profile-name-heading">{user.name}</h2>
            <p className="profile-role-sub">
              {user.title} · <span className="id-sub">ID: {user.id}</span>
            </p>
          </div>
        </div>

        <div className="profile-details-grid">
          <div className="detail-item">
            <span className="detail-label">Demonstration Persona</span>
            <span className="detail-value">{user.name}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">System Role</span>
            <span className="detail-value font-semibold">{user.role}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Identifier (UID)</span>
            <span className="detail-value code-text">{user.id}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Department / Clinic</span>
            <span className="detail-value">{user.department || "PMS Medical Outpatient Clinic"}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Official Email</span>
            <span className="detail-value">{user.email || "—"}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Contact Phone</span>
            <span className="detail-value">{user.phone || "—"}</span>
          </div>
        </div>
      </section>

      {/* PERMISSIONS & RESPONSIBILITIES MATRIX */}
      <div className="permissions-two-col">
        <section className="panel-card permissions-can-card">
          <div className="perm-heading-row">
            <span className="perm-icon-check" aria-hidden="true">✓</span>
            <h2 className="section-mini-heading">Permitted Actions ({user.role})</h2>
          </div>
          <ul className="bullet-list checkmark-list">
            {boundaries.can.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </section>

        <section className="panel-card permissions-cannot-card">
          <div className="perm-heading-row">
            <span className="perm-icon-cross" aria-hidden="true">✕</span>
            <h2 className="section-mini-heading">System Restrictions & Safeguards</h2>
          </div>
          <ul className="bullet-list crossmark-list">
            {boundaries.cannot.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </section>
      </div>

      {/* LOCAL DEMONSTRATION SETTINGS */}
      <section className="panel-card demo-maintenance-card">
        <div className="panel-header-row">
          <div>
            <h2 className="section-mini-heading">Demonstration Environment Controls</h2>
            <p className="panel-subtitle">
              Your modifications (new patients, finalized drafts, version amendments, cancellations)
              are saved to browser storage for evaluation. You can reset anytime.
            </p>
          </div>
          <button
            type="button"
            className="action-btn action-btn-danger"
            onClick={onResetDemoData}
            title="Reset demo data back to default sample state"
          >
            Reset Demonstration Data
          </button>
        </div>
      </section>
    </div>
  )
}
