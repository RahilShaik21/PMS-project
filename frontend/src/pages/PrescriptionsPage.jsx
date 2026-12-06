import { useState, useMemo } from "react"
import PrescriptionTable from "../components/PrescriptionTable.jsx"

export default function PrescriptionsPage({
  user,
  patients,
  prescriptions,
  selectedPatientIdFilter = "",
  onClearPatientFilter,
  onOpen,
  onCreatePrompt,
  onFinalizePrompt,
  onCancelPrompt,
  onAmendPrompt,
  onEditDraftPrompt,
}) {
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("ALL") // "ALL" | "Draft" | "Finalized" | "Cancelled"

  const isDoctor = user.role === "Doctor"
  const isPatient = user.role === "Patient"

  // Counts for tabs
  const countAll = prescriptions.length
  const countDraft = prescriptions.filter((p) => p.status === "Draft").length
  const countFinalized = prescriptions.filter((p) => p.status === "Finalized").length
  const countCancelled = prescriptions.filter((p) => p.status === "Cancelled").length

  // Filtered list
  const filteredRows = useMemo(() => {
    return prescriptions.filter((item) => {
      // Patient filter if passed from Patients page
      if (selectedPatientIdFilter && item.patientId !== selectedPatientIdFilter) {
        return false
      }

      // Status filter
      if (statusFilter !== "ALL" && item.status !== statusFilter) {
        return false
      }

      // Search query filter
      if (!searchQuery.trim()) return true
      const q = searchQuery.toLowerCase().trim()
      const patient = patients.find((p) => String(p.id) === String(item.patientId))
      const patientName = patient ? patient.name.toLowerCase() : ""
      const idMatch = String(item.displayId || item.prescriptionCode || item.id || "").toLowerCase().includes(q)
      const nameMatch = patientName.includes(q)
      const docMatch = (item.doctorName || "").toLowerCase().includes(q)
      const diagMatch = (item.diagnosis || "").toLowerCase().includes(q)
      const medMatch = (item.summary || "").toLowerCase().includes(q)

      return idMatch || nameMatch || docMatch || diagMatch || medMatch
    })
  }, [prescriptions, selectedPatientIdFilter, statusFilter, searchQuery, patients])

  const selectedPatientObj = selectedPatientIdFilter
    ? patients.find((p) => String(p.id) === String(selectedPatientIdFilter))
    : null

  return (
    <div className="page-container prescriptions-page">
      <header className="page-header-row">
        <div>
          <span className="eyebrow-text">
            {isPatient ? "Personal Health Records" : "Clinical Prescriptions"}
          </span>
          <h1 className="page-main-heading">
            {isPatient ? "My Prescriptions" : "Prescription Records"}
          </h1>
          <p className="page-intro-desc">
            {isPatient
              ? "View your active prescriptions, dosage guidelines, and past medication history."
              : isDoctor
                ? "Manage clinical prescriptions for your assigned patients. Draft, finalize, amend, and cancel with clinical audit notes."
                : "Administrative oversight of all clinic prescriptions. Medical details are read-only."}
          </p>
        </div>

        {isDoctor ? (
          <button
            type="button"
            className="action-btn action-btn-primary btn-with-icon"
            onClick={onCreatePrompt}
          >
            <span aria-hidden="true">+</span>
            <span>Write New Prescription</span>
          </button>
        ) : null}
      </header>

      {/* FILTER AND SEARCH CONTROLS */}
      <div className="prescriptions-toolbar">
        {/* Status Filter Tabs */}
        <div className="status-filter-tabs" role="tablist" aria-label="Filter by status">
          <button
            type="button"
            role="tab"
            aria-selected={statusFilter === "ALL"}
            className={`filter-tab ${statusFilter === "ALL" ? "active" : ""}`}
            onClick={() => setStatusFilter("ALL")}
          >
            All <span className="tab-count">{countAll}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={statusFilter === "Draft"}
            className={`filter-tab tab-draft ${statusFilter === "Draft" ? "active" : ""}`}
            onClick={() => setStatusFilter("Draft")}
          >
            Drafts <span className="tab-count">{countDraft}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={statusFilter === "Finalized"}
            className={`filter-tab tab-finalized ${statusFilter === "Finalized" ? "active" : ""}`}
            onClick={() => setStatusFilter("Finalized")}
          >
            Finalized <span className="tab-count">{countFinalized}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={statusFilter === "Cancelled"}
            className={`filter-tab tab-cancelled ${statusFilter === "Cancelled" ? "active" : ""}`}
            onClick={() => setStatusFilter("Cancelled")}
          >
            Cancelled <span className="tab-count">{countCancelled}</span>
          </button>
        </div>

        {/* Search input */}
        <div className="search-input-wrapper">
          <span className="search-icon" aria-hidden="true">🔍</span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by RX ID, patient, drug, or diagnosis..."
            aria-label="Search prescriptions"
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
      </div>

      {/* ACTIVE PATIENT FILTER CHIP */}
      {selectedPatientObj ? (
        <div className="active-filter-banner">
          <span>
            Filtering prescriptions for: <strong>{selectedPatientObj.name}</strong> ({selectedPatientObj.id})
          </span>
          <button
            type="button"
            className="clear-filter-link"
            onClick={onClearPatientFilter}
          >
            Show All Patients ✕
          </button>
        </div>
      ) : null}

      {/* TABLE */}
      <PrescriptionTable
        rows={filteredRows}
        patients={patients}
        user={user}
        onOpen={onOpen}
        onFinalizePrompt={onFinalizePrompt}
        onCancelPrompt={onCancelPrompt}
        onAmendPrompt={onAmendPrompt}
        onEditDraftPrompt={onEditDraftPrompt}
      />
    </div>
  )
}
