import SummaryCard from "../components/SummaryCard.jsx"
import PrescriptionTable from "../components/PrescriptionTable.jsx"

export default function DashboardPage({
  user,
  allPatients,
  patients, // visible patients for this role
  allPrescriptions,
  prescriptions, // visible prescriptions for this role
  doctors,
  activities = [],
  onNavigate,
  onOpen,
  onCreatePrescriptionPrompt,
  onOpenProvisionModal,
}) {
  const isDoctor = user.role === "Doctor"
  const isAdmin = user.role === "Admin"
  const isPatient = user.role === "Patient"

  // Counts derived directly from state
  const totalSystemPatients = allPatients.length
  const totalDoctors = doctors.length
  const totalSystemPrescriptions = allPrescriptions.length
  const totalSystemCancelled = allPrescriptions.filter((p) => p.status === "Cancelled").length

  // Doctor/Patient scoped counts
  const doctorAssignedPatientsCount = patients.length
  const rolePrescriptionsCount = prescriptions.length
  const roleDraftsCount = prescriptions.filter((p) => p.status === "Draft").length
  const roleFinalizedCount = prescriptions.filter((p) => p.status === "Finalized").length
  const roleCancelledCount = prescriptions.filter((p) => p.status === "Cancelled").length

  // Recent 4 prescriptions in view
  const recentPrescriptions = [...prescriptions]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 4)

  return (
    <div className="page-container dashboard-page">
      {/* Top Banner / Welcome Bar */}
      <header className="page-header-banner">
        <div className="header-text-block">
          <div className="role-chip-row">
            <span className={`role-tag role-tag-${user.role.toLowerCase()}`}>
              {user.role} Dashboard
            </span>
            <span className="live-demo-tag">Session Active</span>
          </div>
          <h1 className="welcome-title">Welcome back, {user.name}</h1>
          <p className="welcome-subtitle">{user.note}</p>
        </div>

        {/* Quick actions in header */}
        <div className="header-action-block">
          {isDoctor ? (
            <button
              type="button"
              className="action-btn action-btn-primary btn-with-icon"
              onClick={onCreatePrescriptionPrompt}
            >
              <span aria-hidden="true">+</span>
              <span>New Prescription</span>
            </button>
          ) : null}

          {isAdmin ? (
            <div className="admin-quick-links">
              <button
                type="button"
                className="action-btn action-btn-primary btn-with-icon"
                onClick={onOpenProvisionModal}
                title="Provision a new Doctor or Patient account"
              >
                <span aria-hidden="true">🔑</span>
                <span>Provision Account</span>
              </button>
              <button
                type="button"
                className="secondary-button"
                onClick={() => onNavigate("patients")}
              >
                Patient Registry &rarr;
              </button>
              <button
                type="button"
                className="secondary-button"
                onClick={() => onNavigate("prescriptions")}
              >
                Review Prescriptions &rarr;
              </button>
            </div>
          ) : null}

          {isPatient ? (
            <button
              type="button"
              className="secondary-button"
              onClick={() => onNavigate("prescriptions")}
            >
              View My Prescriptions &rarr;
            </button>
          ) : null}
        </div>
      </header>

      {/* METRICS ROW */}
      <section className="dashboard-metrics-section" aria-label="Key Indicators">
        {isAdmin ? (
          <div className="summary-grid">
            <SummaryCard
              label="Registered Patients"
              value={totalSystemPatients}
              hint="Active clinic demographic accounts"
              accent="navy"
              onClick={() => onNavigate("patients")}
            />
            <SummaryCard
              label="Attending Physicians"
              value={totalDoctors}
              hint="Licensed doctors with prescribing authority"
              accent="blue"
              onClick={() => onNavigate("patients")}
            />
            <SummaryCard
              label="Total Prescriptions"
              value={totalSystemPrescriptions}
              hint="All recorded clinical prescriptions"
              accent="green"
              onClick={() => onNavigate("prescriptions")}
            />
            <SummaryCard
              label="Cancelled Records"
              value={totalSystemCancelled}
              hint="Retained in permanent audit trail"
              accent="red"
              onClick={() => onNavigate("prescriptions")}
            />
          </div>
        ) : null}

        {isDoctor ? (
          <div className="summary-grid">
            <SummaryCard
              label="Assigned Patients"
              value={doctorAssignedPatientsCount}
              hint="Patients in your primary clinical care"
              accent="navy"
              onClick={() => onNavigate("patients")}
            />
            <SummaryCard
              label="Total Prescriptions"
              value={rolePrescriptionsCount}
              hint="Prescriptions for your assigned patients"
              accent="blue"
              onClick={() => onNavigate("prescriptions")}
            />
            <SummaryCard
              label="Finalized Prescriptions"
              value={roleFinalizedCount}
              hint="Active orders verified for dispensing"
              accent="green"
              onClick={() => onNavigate("prescriptions")}
            />
            <SummaryCard
              label="Cancelled Prescriptions"
              value={roleCancelledCount}
              hint="Discontinued with clinical reasons"
              accent="red"
              onClick={() => onNavigate("prescriptions")}
            />
          </div>
        ) : null}

        {isPatient ? (
          <div className="summary-grid">
            <SummaryCard
              label="My Prescriptions"
              value={rolePrescriptionsCount}
              hint="All prescriptions written for you"
              accent="navy"
              onClick={() => onNavigate("prescriptions")}
            />
            <SummaryCard
              label="Active Finalized"
              value={roleFinalizedCount}
              hint="Current medical prescriptions to take"
              accent="green"
              onClick={() => onNavigate("prescriptions")}
            />
            <SummaryCard
              label="Pending Drafts"
              value={roleDraftsCount}
              hint="Under review by your doctor"
              accent="amber"
              onClick={() => onNavigate("prescriptions")}
            />
            <SummaryCard
              label="Cancelled Prescriptions"
              value={roleCancelledCount}
              hint="Past discontinued prescriptions"
              accent="red"
              onClick={() => onNavigate("prescriptions")}
            />
          </div>
        ) : null}
      </section>

      {/* ADMIN SPECIFIC: RECENT ADMINISTRATIVE ACTIVITY + QUICK ACTIONS */}
      {isAdmin ? (
        <section className="panel-card admin-activity-panel">
          <div className="panel-header-row">
            <div>
              <h2 className="panel-title">Recent Administrative Activity</h2>
              <p className="panel-subtitle">
                System events, demographic registry updates, and prescription lifecycle records.
              </p>
            </div>
            <div className="quick-nav-actions">
              <button
                type="button"
                className="btn-link"
                onClick={() => onNavigate("patients")}
              >
                Go to Patients List &rarr;
              </button>
              <button
                type="button"
                className="btn-link"
                onClick={() => onNavigate("prescriptions")}
              >
                Go to Prescriptions List &rarr;
              </button>
            </div>
          </div>

          <div className="activity-timeline-list">
            {activities.slice(0, 5).map((act) => (
              <div key={act.id} className="activity-item">
                <div className="activity-badge-col">
                  <span className={`activity-pill pill-${(act.badge || "audit").toLowerCase()}`}>
                    {act.badge || act.type}
                  </span>
                </div>
                <div className="activity-content">
                  <p className="activity-desc">{act.desc}</p>
                  <span className="activity-meta">
                    Logged by <strong>{act.actor}</strong> · {act.time}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* RECENT PRESCRIPTIONS TABLE */}
      <section className="panel-card">
        <div className="panel-header-row">
          <div>
            <h2 className="panel-title">
              {isPatient ? "Recent Medical Prescriptions" : "Recent Prescription Activity"}
            </h2>
            <p className="panel-subtitle">
              {isPatient
                ? "Your most recently updated medical instructions and treatments."
                : isDoctor
                  ? "Recent prescriptions for your assigned patients."
                  : "Latest clinical prescriptions recorded across the clinic."}
            </p>
          </div>
          <button
            type="button"
            className="btn-link"
            onClick={() => onNavigate("prescriptions")}
          >
            View all {prescriptions.length} prescriptions &rarr;
          </button>
        </div>

        <PrescriptionTable
          rows={recentPrescriptions}
          patients={allPatients}
          user={user}
          onOpen={onOpen}
        />
      </section>
    </div>
  )
}
