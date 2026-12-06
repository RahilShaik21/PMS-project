import { useState, useMemo, useEffect, useCallback } from "react"
import Sidebar from "./components/Sidebar.jsx"
import ConfirmationDialog from "./components/ConfirmationDialog.jsx"
import CancelModal from "./components/CancelModal.jsx"
import PatientFormModal from "./components/PatientFormModal.jsx"
import PrescriptionFormModal from "./components/PrescriptionFormModal.jsx"
import AccountProvisioningModal from "./components/AccountProvisioningModal.jsx"
import UnauthorizedView from "./components/UnauthorizedView.jsx"

import { authService } from "./api/authService.js"
import { patientService } from "./api/patientService.js"
import { prescriptionService } from "./api/prescriptionService.js"
import { doctorService } from "./api/doctorService.js"
import { auditService } from "./api/auditService.js"

import LoginPage from "./pages/LoginPage.jsx"
import RegistrationInfoPage from "./pages/RegistrationInfoPage.jsx"
import DashboardPage from "./pages/DashboardPage.jsx"
import PatientsPage from "./pages/PatientsPage.jsx"
import PrescriptionsPage from "./pages/PrescriptionsPage.jsx"
import PrescriptionDetailPage from "./pages/PrescriptionDetailPage.jsx"
import ProfilePage from "./pages/ProfilePage.jsx"

function visiblePatients(user, allPatients) {
  if (!user) return []
  if (user.role === "Admin") return allPatients
  if (user.role === "Doctor") {
    // For doctor, patientService.listPatients() already returns only assigned patients,
    // but filter by assignedDoctorId or user.id / user.doctorId as a safeguard
    return allPatients.filter(
      (p) =>
        p.assignedDoctorId == null ||
        String(p.assignedDoctorId) === String(user.doctorId || user.id)
    )
  }
  if (user.role === "Patient") {
    return allPatients.filter(
      (p) =>
        String(p.id) === String(user.patientId || user.id) ||
        String(p.userId) === String(user.id)
    )
  }
  return []
}

function visiblePrescriptions(user, allPatients, allPrescriptions) {
  if (!user) return []
  if (user.role === "Admin") return allPrescriptions
  if (user.role === "Doctor") {
    const assignedPatientIds = new Set(allPatients.map((p) => String(p.id)))
    return allPrescriptions.filter(
      (rx) =>
        assignedPatientIds.has(String(rx.patientId)) ||
        String(rx.doctorId) === String(user.doctorId || user.id)
    )
  }
  if (user.role === "Patient") {
    return allPrescriptions.filter(
      (rx) =>
        String(rx.patientId) === String(user.patientId || user.id)
    )
  }
  return []
}

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => authService.getCurrentUser())
  const [showRegistrationInfo, setShowRegistrationInfo] = useState(false)

  const [page, setPage] = useState("dashboard")
  const [selectedPrescriptionId, setSelectedPrescriptionId] = useState("")
  const [selectedPatientIdFilter, setSelectedPatientIdFilter] = useState("")

  // Real data state from Spring Boot + MySQL
  const [patients, setPatients] = useState([])
  const [doctorList, setDoctorList] = useState([])
  const [prescriptions, setPrescriptions] = useState([])
  const [activities, setActivities] = useState([])
  const [isLoadingData, setIsLoadingData] = useState(false)

  // Toast notifications
  const [toast, setToast] = useState(null)

  function showToast(message, type = "success") {
    setToast({ message, type })
  }

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        setToast(null)
      }, 4000)
      return () => clearTimeout(timer)
    }
  }, [toast])

  // Data fetching from backend
  const refreshData = useCallback(async () => {
    if (!currentUser) return
    setIsLoadingData(true)
    try {
      const [fetchedPatients, fetchedPrescriptions, fetchedDoctors] = await Promise.all([
        patientService.listPatients().catch((err) => {
          console.error("Failed to load patients:", err)
          return []
        }),
        prescriptionService.listPrescriptions().catch((err) => {
          console.error("Failed to load prescriptions:", err)
          return []
        }),
        doctorService.listDoctors().catch((err) => {
          console.error("Failed to load doctors:", err)
          return []
        }),
      ])

      setPatients(fetchedPatients)
      setPrescriptions(fetchedPrescriptions)
      setDoctorList(fetchedDoctors)

      if (currentUser.role === "Admin") {
        const logs = await auditService.getRecentLogs().catch(() => [])
        setActivities(logs)
      }
    } catch (e) {
      console.error("Error refreshing data:", e)
    } finally {
      setIsLoadingData(false)
    }
  }, [currentUser])

  useEffect(() => {
    if (currentUser) {
      refreshData()
    } else {
      setPatients([])
      setPrescriptions([])
      setDoctorList([])
      setActivities([])
    }
  }, [currentUser, refreshData])

  const user = currentUser

  // Scoped views
  const patientsInView = useMemo(
    () => visiblePatients(user, patients),
    [user, patients],
  )

  const prescriptionsInView = useMemo(
    () => visiblePrescriptions(user, patients, prescriptions),
    [user, patients, prescriptions],
  )

  // Doctor's assigned patients for prescribing form
  const doctorAssignedPatients = useMemo(() => {
    if (!user || user.role !== "Doctor") return []
    return patientsInView
  }, [user, patientsInView])

  // Modal dialog states
  const [provisionModalOpen, setProvisionModalOpen] = useState(false)
  const [patientModalOpen, setPatientModalOpen] = useState(false)
  const [patientToEdit, setPatientToEdit] = useState(null)

  const [prescriptionModalOpen, setPrescriptionModalOpen] = useState(false)
  const [prescriptionModalMode, setPrescriptionModalMode] = useState("create")
  const [targetPrescription, setTargetPrescription] = useState(null)

  const [cancelModalOpen, setCancelModalOpen] = useState(false)
  const [cancelTarget, setCancelTarget] = useState(null)

  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    title: "",
    message: "",
    onConfirm: () => {},
    confirmVariant: "primary",
    confirmLabel: "Confirm",
  })

  // Authentication Handlers
  async function handleLogin(email, password) {
    const result = await authService.login(email, password)
    setCurrentUser(result.user)
    setPage("dashboard")
    setSelectedPrescriptionId("")
    setSelectedPatientIdFilter("")
    setShowRegistrationInfo(false)
    showToast(
      `Authenticated successfully as ${result.user.name} (${result.user.role}).`,
      "info",
    )
  }

  async function handleLogout() {
    await authService.logout()
    setCurrentUser(null)
    setPage("dashboard")
    setSelectedPrescriptionId("")
    setSelectedPatientIdFilter("")
    showToast("Signed out of PMS session.", "info")
  }

  function handleNavigate(targetPage) {
    setPage(targetPage)
    if (targetPage !== "prescriptions" && targetPage !== "detail") {
      setSelectedPatientIdFilter("")
    }
  }

  function openPrescriptionDetail(id) {
    setSelectedPrescriptionId(String(id))
    setPage("detail")
  }

  // ACCOUNT PROVISIONING (Admin Only) -> Live Spring Boot POST /api/admin/accounts
  async function handleProvisionAccount(accountData) {
    if (!user || user.role !== "Admin") {
      throw new Error("Unauthorized: Only Clinic Administrators can provision accounts.")
    }

    try {
      const created = await authService.provisionAccount(accountData)
      await refreshData()
      showToast(`Account provisioned successfully for ${created.name} (${created.role}).`)
      setProvisionModalOpen(false)
    } catch (err) {
      showToast(err.message || "Failed to provision account.", "error")
      throw err
    }
  }

  // PATIENT ACTIONS (Admin Demographic Updates) -> Live Spring Boot PUT /api/patients/{id}
  async function handleSavePatient(formData) {
    if (!user || user.role !== "Admin") return

    try {
      if (formData.id) {
        await patientService.updatePatient(formData.id, formData)
        showToast(`Demographic details for ${formData.name} updated successfully.`)
        setPatientModalOpen(false)
        await refreshData()
      } else {
        // Direct to Account Provisioning modal for complete registration with credentials
        setPatientModalOpen(false)
        setProvisionModalOpen(true)
        showToast("Use Account Provisioning to create user accounts with login credentials.", "info")
      }
    } catch (err) {
      showToast(err.message || "Failed to update patient record.", "error")
    }
  }

  // PRESCRIPTION ACTIONS (Doctor Clinical Workflow) -> Live Spring Boot REST API
  async function handlePrescriptionSubmit(formData, shouldFinalize) {
    if (!user || user.role !== "Doctor") return

    try {
      if (prescriptionModalMode === "create") {
        const created = await prescriptionService.createPrescription({
          ...formData,
          saveAsDraft: !shouldFinalize,
        })
        showToast(
          shouldFinalize
            ? `Prescription ${created.displayId || created.id} created and finalized.`
            : `Draft prescription ${created.displayId || created.id} saved successfully.`
        )
      } else if (prescriptionModalMode === "edit-draft") {
        const updated = await prescriptionService.updateDraft(formData.id, {
          ...formData,
          finalizeImmediately: shouldFinalize,
        })
        showToast(
          shouldFinalize
            ? `Draft ${updated.displayId || updated.id} finalized successfully.`
            : `Draft ${updated.displayId || updated.id} updated.`
        )
      } else if (prescriptionModalMode === "amend") {
        const amended = await prescriptionService.amendPrescription(formData.id, {
          ...formData,
          amendmentReason: formData.amendmentNote || "Clinical modification to medication dosage or frequency",
        })
        showToast(
          `Prescription ${amended.displayId || amended.id} amended to Version ${amended.versions?.length || 2}. Prior versions preserved.`
        )
      }

      setPrescriptionModalOpen(false)
      await refreshData()
    } catch (err) {
      showToast(err.message || "Failed to save prescription.", "error")
    }
  }

  // Doctor prompt to finalize draft with confirmation
  function promptFinalize(id) {
    const rx = prescriptions.find((r) => String(r.id) === String(id))
    if (!rx) return
    setConfirmDialog({
      isOpen: true,
      title: "Confirm Prescription Finalization",
      message: `Are you sure you want to finalize prescription ${rx.displayId || rx.id}? Finalizing locks this version for pharmacy dispensing. Prior draft history remains permanently visible.`,
      confirmVariant: "success",
      confirmLabel: "Finalize Now",
      onConfirm: () => executeFinalize(id),
    })
  }

  async function executeFinalize(id) {
    if (!user || user.role !== "Doctor") return

    try {
      const finalized = await prescriptionService.finalizePrescription(id)
      showToast(`Prescription ${finalized.displayId || finalized.id} has been finalized.`)
      await refreshData()
    } catch (err) {
      showToast(err.message || "Failed to finalize prescription.", "error")
    }
  }

  // Doctor prompt to cancel
  function promptCancel(rx) {
    setCancelTarget(rx)
    setCancelModalOpen(true)
  }

  async function executeCancel(id, reason) {
    if (!user || user.role !== "Doctor") return

    try {
      const cancelled = await prescriptionService.cancelPrescription(id, reason)
      showToast(`Prescription ${cancelled.displayId || cancelled.id} has been cancelled and retained in history.`, "warning")
      setCancelModalOpen(false)
      setCancelTarget(null)
      await refreshData()
    } catch (err) {
      showToast(err.message || "Failed to cancel prescription.", "error")
    }
  }

  // If no user is authenticated, show either Registration Policy info or the Login screen
  if (!user) {
    if (showRegistrationInfo) {
      return (
        <>
          <RegistrationInfoPage onBackToLogin={() => setShowRegistrationInfo(false)} />
          {toast ? (
            <div className={`app-toast toast-${toast.type}`} role="status">
              <span>{toast.message}</span>
            </div>
          ) : null}
        </>
      )
    }

    return (
      <>
        <LoginPage
          onLogin={handleLogin}
          onOpenRegistrationInfo={() => setShowRegistrationInfo(true)}
        />
        {toast ? (
          <div className={`app-toast toast-${toast.type}`} role="status">
            <span>{toast.message}</span>
          </div>
        ) : null}
      </>
    )
  }

  // Authorization Check for Current Page
  const isAuthorizedForCurrentPage = (() => {
    if (page === "dashboard" || page === "profile") return true
    if (page === "patients" || page === "prescriptions" || page === "detail") return true
    return false
  })()

  // Selected prescription for detail page
  const selectedPrescription = prescriptionsInView.find(
    (item) => String(item.id) === String(selectedPrescriptionId),
  )
  const selectedPatient = selectedPrescription
    ? patients.find((p) => String(p.id) === String(selectedPrescription.patientId))
    : null

  const canDoctorManageSelected =
    user.role === "Doctor" &&
    selectedPatient &&
    (selectedPatient.assignedDoctorId == null ||
      String(selectedPatient.assignedDoctorId) === String(user.doctorId || user.id) ||
      String(selectedPrescription?.doctorId) === String(user.doctorId || user.id))

  return (
    <div className="app-shell">
      {/* Toast alert message */}
      {toast ? (
        <div className={`app-toast toast-${toast.type}`} role="status">
          <span>{toast.message}</span>
          <button
            type="button"
            className="toast-close-btn"
            onClick={() => setToast(null)}
            aria-label="Close notification"
          >
            ✕
          </button>
        </div>
      ) : null}

      {/* Responsive Sidebar */}
      <Sidebar
        user={user}
        page={page}
        onNavigate={handleNavigate}
        onLogout={handleLogout}
      />

      {/* Main Workspace Content Area */}
      <main className="workspace-main" id="main-content">
        {isLoadingData ? (
          <div className="loading-banner" style={{ padding: "8px 24px", fontSize: "0.85rem", color: "#64748b", background: "#f8fafc" }}>
            Synchronizing records with live PMS server...
          </div>
        ) : null}

        {!isAuthorizedForCurrentPage ? (
          <UnauthorizedView
            userRole={user.role}
            targetPage={page}
            onReturnToDashboard={() => setPage("dashboard")}
          />
        ) : null}

        {isAuthorizedForCurrentPage && page === "dashboard" ? (
          <DashboardPage
            user={user}
            allPatients={patients}
            patients={patientsInView}
            allPrescriptions={prescriptions}
            prescriptions={prescriptionsInView}
            doctors={doctorList}
            activities={activities}
            onNavigate={handleNavigate}
            onOpen={openPrescriptionDetail}
            onOpenProvisionModal={() => setProvisionModalOpen(true)}
            onCreatePrescriptionPrompt={() => {
              setPrescriptionModalMode("create")
              setTargetPrescription(null)
              setPrescriptionModalOpen(true)
            }}
          />
        ) : null}

        {isAuthorizedForCurrentPage && page === "patients" ? (
          <PatientsPage
            user={user}
            patients={patientsInView}
            onOpenProvisionModal={() => setProvisionModalOpen(true)}
            onOpenAddModal={() => {
              setPatientToEdit(null)
              setPatientModalOpen(true)
            }}
            onOpenEditModal={(patient) => {
              setPatientToEdit(patient)
              setPatientModalOpen(true)
            }}
            onNavigateToPrescriptionsForPatient={(patientId) => {
              setSelectedPatientIdFilter(String(patientId))
              setPage("prescriptions")
            }}
            onCreatePrescriptionForPatient={(patientId) => {
              setPrescriptionModalMode("create")
              setTargetPrescription({ patientId })
              setPrescriptionModalOpen(true)
            }}
          />
        ) : null}

        {isAuthorizedForCurrentPage && page === "prescriptions" ? (
          <PrescriptionsPage
            user={user}
            patients={patients}
            prescriptions={prescriptionsInView}
            selectedPatientIdFilter={selectedPatientIdFilter}
            onClearPatientFilter={() => setSelectedPatientIdFilter("")}
            onOpen={openPrescriptionDetail}
            onCreatePrompt={() => {
              setPrescriptionModalMode("create")
              setTargetPrescription(null)
              setPrescriptionModalOpen(true)
            }}
            onFinalizePrompt={promptFinalize}
            onCancelPrompt={promptCancel}
            onAmendPrompt={(rx) => {
              setPrescriptionModalMode("amend")
              setTargetPrescription(rx)
              setPrescriptionModalOpen(true)
            }}
            onEditDraftPrompt={(rx) => {
              setPrescriptionModalMode("edit-draft")
              setTargetPrescription(rx)
              setPrescriptionModalOpen(true)
            }}
          />
        ) : null}

        {isAuthorizedForCurrentPage && page === "detail" && selectedPrescription ? (
          <PrescriptionDetailPage
            prescription={selectedPrescription}
            patient={selectedPatient}
            user={user}
            canManage={canDoctorManageSelected}
            onBack={() => setPage("prescriptions")}
            onFinalizePrompt={promptFinalize}
            onCancelPrompt={promptCancel}
            onAmendPrompt={(rx) => {
              setPrescriptionModalMode("amend")
              setTargetPrescription(rx)
              setPrescriptionModalOpen(true)
            }}
            onEditDraftPrompt={(rx) => {
              setPrescriptionModalMode("edit-draft")
              setTargetPrescription(rx)
              setPrescriptionModalOpen(true)
            }}
          />
        ) : null}

        {isAuthorizedForCurrentPage && page === "detail" && !selectedPrescription ? (
          <div className="page-container record-unavailable-page">
            <div className="empty-state-box">
              <div className="empty-icon">🔒</div>
              <h2>Record Not Accessible</h2>
              <p>
                The requested prescription is outside your active role's clinical authorization view
                or does not exist.
              </p>
              <button
                type="button"
                className="action-btn action-btn-primary"
                onClick={() => setPage("prescriptions")}
              >
                Return to Prescriptions List
              </button>
            </div>
          </div>
        ) : null}

        {isAuthorizedForCurrentPage && page === "profile" ? (
          <ProfilePage
            user={user}
            onResetDemoData={() => showToast("Profile active in live database mode.", "info")}
            onLogout={handleLogout}
          />
        ) : null}
      </main>

      {/* Admin Account Provisioning Modal (Doctor & Patient accounts) */}
      <AccountProvisioningModal
        isOpen={provisionModalOpen}
        onClose={() => setProvisionModalOpen(false)}
        onProvision={handleProvisionAccount}
        doctorList={doctorList}
      />

      {/* Admin Patient Modal (Edit Demographic details) */}
      <PatientFormModal
        isOpen={patientModalOpen}
        onClose={() => setPatientModalOpen(false)}
        onSubmit={handleSavePatient}
        patientToEdit={patientToEdit}
        doctorList={doctorList}
      />

      {/* Doctor Prescription Modal (Create Draft, Edit Draft, Amend) */}
      <PrescriptionFormModal
        isOpen={prescriptionModalOpen}
        onClose={() => setPrescriptionModalOpen(false)}
        onSubmit={handlePrescriptionSubmit}
        mode={prescriptionModalMode}
        doctorPatients={doctorAssignedPatients}
        initialPrescription={targetPrescription}
      />

      {/* Doctor Cancel Modal */}
      <CancelModal
        isOpen={cancelModalOpen}
        onClose={() => {
          setCancelModalOpen(false)
          setCancelTarget(null)
        }}
        onConfirm={executeCancel}
        prescriptionId={cancelTarget?.displayId || cancelTarget?.id || ""}
        patientName={
          patients.find((p) => String(p.id) === String(cancelTarget?.patientId))?.name || ""
        }
      />

      {/* Generic Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={confirmDialog.isOpen}
        onClose={() => setConfirmDialog((prev) => ({ ...prev, isOpen: false }))}
        onConfirm={confirmDialog.onConfirm}
        title={confirmDialog.title}
        message={confirmDialog.message}
        confirmLabel={confirmDialog.confirmLabel}
        confirmVariant={confirmDialog.confirmVariant}
      />
    </div>
  )
}
