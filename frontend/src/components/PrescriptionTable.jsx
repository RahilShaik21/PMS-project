import StatusBadge from "./StatusBadge.jsx"
import { formatDate } from "../data/demoData.js"

export default function PrescriptionTable({
  rows,
  patients,
  user,
  onOpen,
  onFinalizePrompt,
  onCancelPrompt,
  onAmendPrompt,
  onEditDraftPrompt,
}) {
  if (rows.length === 0) {
    return (
      <div className="empty-state-box">
        <div className="empty-icon" aria-hidden="true">&#128196;</div>
        <h3>No prescription records found</h3>
        <p>No prescriptions match the active search or status criteria for this view.</p>
      </div>
    )
  }

  return (
    <div className="table-wrap">
      <table className="medical-table">
        <thead>
          <tr>
            <th>Prescription ID</th>
            <th>Patient</th>
            <th>Attending Doctor</th>
            <th>Diagnosis</th>
            <th>Medication</th>
            <th>Issue / Update Date</th>
            <th>Version</th>
            <th>Status</th>
            <th className="th-actions">Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const patient = patients.find((p) => String(p.id) === String(row.patientId))
            const currentVersionNum = row.versions ? row.versions.length : (row.currentVersion || 1)
            const latestVer = row.versions ? row.versions[row.versions.length - 1] : null
            const displayMed = row.summary || (latestVer?.items?.[0] ? `${latestVer.items[0].name} ${latestVer.items[0].strength}` : "—")
            const displayDiagnosis = row.diagnosis || latestVer?.diagnosis || "—"

            const isDoctor = user.role === "Doctor"
            const canDoctorManage =
              isDoctor &&
              ((patient && String(patient.assignedDoctorId) === String(user.id)) ||
                String(row.doctorId) === String(user.doctorId || user.id))

            return (
              <tr key={row.id}>
                <td className="td-code">
                  <strong>{row.displayId || row.prescriptionCode || row.id}</strong>
                </td>
                <td>
                  <div className="td-patient">
                    <span className="td-name">{patient ? patient.name : "Unknown Patient"}</span>
                    <span className="td-sub">{row.patientId}</span>
                  </div>
                </td>
                <td className="td-muted">{row.doctorName}</td>
                <td>
                  <span className="td-diagnosis" title={displayDiagnosis}>
                    {displayDiagnosis}
                  </span>
                </td>
                <td>
                  <strong>{displayMed}</strong>
                </td>
                <td className="td-nowrap">{formatDate(row.updatedAt)}</td>
                <td className="td-center">
                  <span className="version-pill">v{currentVersionNum}</span>
                </td>
                <td>
                  <StatusBadge status={row.status} />
                </td>
                <td className="td-actions">
                  <div className="table-action-group">
                    <button
                      type="button"
                      className="btn-link"
                      onClick={() => onOpen(row.id)}
                      title="View full prescription details and history"
                    >
                      Details
                    </button>

                    {canDoctorManage && row.status === "Draft" ? (
                      <>
                        {onEditDraftPrompt ? (
                          <button
                            type="button"
                            className="btn-subtle"
                            onClick={() => onEditDraftPrompt(row)}
                            title="Edit draft fields"
                          >
                            Edit
                          </button>
                        ) : null}
                        {onFinalizePrompt ? (
                          <button
                            type="button"
                            className="btn-success-sm"
                            onClick={() => onFinalizePrompt(row.id)}
                            title="Finalize this prescription"
                          >
                            Finalize
                          </button>
                        ) : null}
                      </>
                    ) : null}

                    {canDoctorManage && row.status === "Finalized" ? (
                      <>
                        {onAmendPrompt ? (
                          <button
                            type="button"
                            className="btn-subtle"
                            onClick={() => onAmendPrompt(row)}
                            title="Amend prescription (creates new version)"
                          >
                            Amend
                          </button>
                        ) : null}
                        {onCancelPrompt ? (
                          <button
                            type="button"
                            className="btn-danger-sm"
                            onClick={() => onCancelPrompt(row)}
                            title="Cancel prescription (requires clinical reason)"
                          >
                            Cancel
                          </button>
                        ) : null}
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
  )
}
