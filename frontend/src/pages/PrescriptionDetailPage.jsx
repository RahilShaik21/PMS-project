import { useState } from "react"
import StatusBadge from "../components/StatusBadge.jsx"
import { calculateAge, formatDate } from "../data/demoData.js"

export default function PrescriptionDetailPage({
  prescription,
  patient,
  user,
  canManage,
  onBack,
  onFinalizePrompt,
  onCancelPrompt,
  onAmendPrompt,
  onEditDraftPrompt,
}) {
  const [expandedVersion, setExpandedVersion] = useState(null)

  const versions = prescription.versions || []
  const currentVer = versions[versions.length - 1] || {}
  const currentItems = currentVer.items || []
  const currentVersionNumber = versions.length

  const isCancelled = prescription.status === "Cancelled"
  const isFinalized = prescription.status === "Finalized"
  const isDraft = prescription.status === "Draft"

  const displayDiagnosis =
    currentVer.diagnosis || prescription.diagnosis || "No specific diagnosis listed"

  return (
    <div className="page-container detail-page">
      {/* Navigation and Title Header */}
      <div className="detail-top-nav">
        <button type="button" className="btn-back-link" onClick={onBack}>
          &larr; Back to Prescriptions
        </button>
      </div>

      <header className="detail-header-card">
        <div className="detail-header-info">
          <div className="detail-id-row">
            <span className="rx-id-tag">{prescription.id}</span>
            <StatusBadge status={prescription.status} version={currentVersionNumber} />
          </div>
          <h1 className="detail-title">
            {prescription.summary ||
              (currentItems[0] ? `${currentItems[0].name} ${currentItems[0].strength}` : "Prescription Details")}
          </h1>
          <p className="detail-subtitle">
            Patient: <strong>{patient ? patient.name : "Unknown"}</strong> · Prescribed by{" "}
            <strong>{prescription.doctorName}</strong> · Last updated{" "}
            {formatDate(prescription.updatedAt)}
          </p>
        </div>

        {/* Action Controls for Doctor */}
        {canManage ? (
          <div className="detail-action-toolbar">
            {isDraft ? (
              <>
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => onEditDraftPrompt(prescription)}
                >
                  Edit Draft
                </button>
                <button
                  type="button"
                  className="action-btn action-btn-success"
                  onClick={() => onFinalizePrompt(prescription.id)}
                >
                  Finalize Prescription
                </button>
              </>
            ) : null}

            {isFinalized ? (
              <>
                <button
                  type="button"
                  className="action-btn action-btn-primary"
                  onClick={() => onAmendPrompt(prescription)}
                >
                  Amend (New Version)
                </button>
                <button
                  type="button"
                  className="action-btn action-btn-danger"
                  onClick={() => onCancelPrompt(prescription)}
                >
                  Cancel Prescription
                </button>
              </>
            ) : null}
          </div>
        ) : null}
      </header>

      {/* CANCELLATION NOTICE IF CANCELLED */}
      {isCancelled ? (
        <div className="cancellation-alert-box" role="alert">
          <div className="alert-heading-row">
            <span className="alert-icon" aria-hidden="true">⚠️</span>
            <h3>Prescription Cancelled</h3>
          </div>
          <p className="cancel-reason-text">
            <strong>Logged Clinical Reason:</strong> {prescription.cancellationReason || "Discontinued by attending physician."}
          </p>
          <p className="cancel-audit-note">
            <strong>Audit Policy:</strong> Cancelled prescriptions are preserved indefinitely in clinical
            history to ensure regulatory traceability. This prescription cannot be reactivated or deleted.
          </p>
        </div>
      ) : null}

      {/* TWO COLUMN OVERVIEW: PATIENT & CLINICAL DATA */}
      <div className="detail-two-col-grid">
        {/* Patient and Doctor Demographics */}
        <section className="panel-card">
          <h2 className="section-mini-heading">Patient & Provider Information</h2>
          <dl className="key-value-list">
            <div>
              <dt>Patient Name</dt>
              <dd className="font-semibold">{patient ? patient.name : "Unknown"}</dd>
            </div>
            <div>
              <dt>Patient ID</dt>
              <dd className="code-text">{prescription.patientId}</dd>
            </div>
            <div>
              <dt>Age / DOB</dt>
              <dd>
                {patient ? `${calculateAge(patient.dateOfBirth)} (${formatDate(patient.dateOfBirth)})` : "—"}
              </dd>
            </div>
            <div>
              <dt>Attending Doctor</dt>
              <dd className="font-semibold">{prescription.doctorName}</dd>
            </div>
            <div>
              <dt>Clinical Diagnosis</dt>
              <dd className="diagnosis-highlight">{displayDiagnosis}</dd>
            </div>
            <div>
              <dt>Current Status</dt>
              <dd>
                <StatusBadge status={prescription.status} version={currentVersionNumber} />
              </dd>
            </div>
          </dl>
        </section>

        {/* Current Active Instructions */}
        <section className="panel-card">
          <div className="section-head-with-badge">
            <h2 className="section-mini-heading">Current Medication Instructions</h2>
            <span className="version-pill">Version {currentVersionNumber}</span>
          </div>

          {currentItems.map((item, idx) => (
            <article key={idx} className="medication-detail-card">
              <div className="med-name-banner">
                <span className="med-capsule-icon" aria-hidden="true">💊</span>
                <div>
                  <h3 className="med-full-name">
                    {item.name} {item.strength}
                  </h3>
                  <span className="med-route-tag">Route: {item.route || "Oral"}</span>
                </div>
              </div>

              <div className="med-grid-specs">
                <div className="spec-item">
                  <span className="spec-label">Dosage Unit</span>
                  <span className="spec-value">{item.dosage}</span>
                </div>
                <div className="spec-item">
                  <span className="spec-label">Frequency</span>
                  <span className="spec-value">{item.frequency}</span>
                </div>
                <div className="spec-item">
                  <span className="spec-label">Duration</span>
                  <span className="spec-value">{item.duration}</span>
                </div>
              </div>

              <div className="med-instruction-box">
                <span className="instruction-heading">Administration Instructions:</span>
                <p>{item.instructions || "Follow standard clinical dosing instructions."}</p>
              </div>
            </article>
          ))}
        </section>
      </div>

      {/* COMPLETE VERSION HISTORY AUDIT TRAIL */}
      <section className="panel-card history-panel">
        <div className="panel-header-row">
          <div>
            <h2 className="section-mini-heading">Complete Version Audit Trail</h2>
            <p className="panel-subtitle">
              Immutable version history. Amending or cancelling appends revisions without altering previous records.
            </p>
          </div>
          <span className="history-count-tag">{versions.length} recorded version(s)</span>
        </div>

        <ol className="version-timeline-list">
          {versions.map((ver) => {
            const isLatest = ver.version === currentVersionNumber
            const isExpanded = expandedVersion === ver.version
            return (
              <li
                key={ver.version}
                className={`timeline-entry ${isLatest ? "latest" : ""}`}
              >
                <div className="timeline-marker">
                  <span className="timeline-dot"></span>
                </div>

                <div className="timeline-body">
                  <div className="timeline-header-line">
                    <div className="timeline-title-group">
                      <strong className="timeline-ver-title">Version {ver.version}</strong>
                      <StatusBadge status={ver.status} />
                      {isLatest ? <span className="active-tag">Current</span> : null}
                    </div>
                    <span className="timeline-date">
                      {formatDate(ver.at)} · Recorded by {ver.by}
                    </span>
                  </div>

                  <p className="timeline-note">
                    <strong>Audit Note:</strong> {ver.note}
                  </p>

                  {ver.diagnosis ? (
                    <p className="timeline-diag">
                      <strong>Diagnosis:</strong> {ver.diagnosis}
                    </p>
                  ) : null}

                  {/* Expand/Collapse details of earlier versions */}
                  <div className="timeline-expand-wrapper">
                    <button
                      type="button"
                      className="btn-toggle-version"
                      onClick={() =>
                        setExpandedVersion((prev) => (prev === ver.version ? null : ver.version))
                      }
                    >
                      {isExpanded ? "▲ Hide version instructions" : "▼ View version instructions"}
                    </button>

                    {isExpanded && ver.items && ver.items.length > 0 ? (
                      <div className="version-snapshot-box">
                        {ver.items.map((it, i) => (
                          <div key={i} className="snapshot-item">
                            <strong>
                              {it.name} {it.strength}
                            </strong>{" "}
                            — {it.dosage}, {it.frequency} for {it.duration}.
                            <p className="snapshot-instruct">{it.instructions}</p>
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </div>
              </li>
            )
          })}
        </ol>
      </section>

      {/* ROLE BOUNDARY NOTES */}
      <footer className="detail-footer-notes">
        {user.role === "Admin" ? (
          <div className="boundary-note">
            🛡️ <strong>Admin Access:</strong> You are viewing this prescription for administrative and compliance auditing. Administrators cannot alter medical instructions or change prescription statuses.
          </div>
        ) : null}

        {user.role === "Patient" ? (
          <div className="boundary-note">
            👤 <strong>Patient Access:</strong> You are viewing your personal medication instructions. If you have questions about dosages or side effects, please contact your attending physician.
          </div>
        ) : null}
      </footer>
    </div>
  )
}
