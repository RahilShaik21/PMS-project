export default function UnauthorizedView({ userRole, targetPage, onReturnToDashboard }) {
  return (
    <div className="page-container unauthorized-page">
      <div className="empty-state-box unauthorized-box">
        <div className="empty-icon security-alert-icon" aria-hidden="true">🔒</div>
        <h2>Access Restricted by Role Policy</h2>
        <p className="unauthorized-desc">
          Your current authenticated role (<strong>{userRole}</strong>) does not have authorization
          to access the <code>{targetPage}</code> module or operations.
        </p>
        <div className="security-policy-reminder">
          <strong>Security Boundary:</strong> In accordance with clinical governance and patient data
          privacy standards, navigation and data access are strictly segregated by role.
        </div>
        <button
          type="button"
          className="action-btn action-btn-primary"
          onClick={onReturnToDashboard}
        >
          &larr; Return to Authorized Dashboard
        </button>
      </div>
    </div>
  )
}
