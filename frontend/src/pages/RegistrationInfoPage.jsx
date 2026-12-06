export default function RegistrationInfoPage({ onBackToLogin }) {
  return (
    <div className="login-screen-wrapper">
      <div className="login-container">
        <div className="login-brand-header">
          <div className="login-logo-cross" aria-hidden="true">+</div>
          <h1 className="login-title">Account Registration & Provisioning</h1>
          <p className="login-subtitle">
            Prescription Management System (PMS) Access Policy
          </p>
        </div>

        <div className="login-card-content registration-info-card">
          <div className="security-policy-banner">
            <span className="policy-badge">Clinical Security Standard</span>
            <h2>Public Self-Registration is Disabled</h2>
            <p>
              To maintain strict healthcare data privacy and comply with clinical regulatory
              standards (HIPAA and Medical Record Governance), PMS does not permit self-service
              public account creation. All identities must be clinically verified.
            </p>
          </div>

          <div className="provisioning-roles-grid">
            <article className="info-role-item">
              <div className="info-role-icon">👤</div>
              <div>
                <h3>Patient Accounts</h3>
                <p>
                  Patient accounts are registered exclusively by authorized Clinic Administration
                  staff during clinical intake or outpatient admission. Once verified, patients
                  receive secure access credentials.
                </p>
                <span className="info-contact-tip">
                  Patients needing account access should present photo ID at the clinic reception.
                </span>
              </div>
            </article>

            <article className="info-role-item">
              <div className="info-role-icon">🩺</div>
              <div>
                <h3>Attending Physicians & Clinicians</h3>
                <p>
                  Doctor accounts are provisioned exclusively by the Medical Director and Health
                  Informatics Administration following medical license verification and clinical
                  credentialing.
                </p>
                <span className="info-contact-tip">
                  Clinicians should contact the Medical Staff Office for account provisioning.
                </span>
              </div>
            </article>

            <article className="info-role-item">
              <div className="info-role-icon">🛡️</div>
              <div>
                <h3>Clinic Administrators</h3>
                <p>
                  Administrative accounts have oversight over demographic records and account provisioning.
                  Admin access is granted through internal IT security protocols and cannot be requested
                  publicly.
                </p>
              </div>
            </article>
          </div>

          <div className="contact-support-panel">
            <h4>Clinic Support & Administration Contact</h4>
            <div className="contact-details-row">
              <span><strong>Phone:</strong> +1 (555) 019-2831</span>
              <span><strong>Email:</strong> admin@pms-clinic.org</span>
              <span><strong>Hours:</strong> Mon–Fri, 8:00 AM – 6:00 PM</span>
            </div>
          </div>

          <div className="registration-actions">
            <button
              type="button"
              className="action-btn action-btn-primary"
              onClick={onBackToLogin}
            >
              &larr; Return to Sign In
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
