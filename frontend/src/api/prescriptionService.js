import { api } from "./client.js"

export function normalizePrescription(rx) {
  if (!rx) return null

  const normalizedStatus =
    rx.status === "DRAFT"
      ? "Draft"
      : rx.status === "FINALIZED"
        ? "Finalized"
        : rx.status === "CANCELLED"
          ? "Cancelled"
          : rx.status

  const versions = (rx.versions || []).map((v) => {
    const vStatus =
      v.status === "DRAFT"
        ? "Draft"
        : v.status === "FINALIZED"
          ? "Finalized"
          : v.status === "CANCELLED"
            ? "Cancelled"
            : v.status

    const item = {
      name: v.medicationName || "",
      strength: v.strength || "",
      dosage: v.dosage || "",
      route: v.route || "Oral",
      frequency: v.frequency || "",
      duration: v.duration || "",
      instructions: v.instructions || "",
    }

    const note =
      v.amendmentReason ||
      (vStatus === "Cancelled"
        ? rx.cancellationReason || "Prescription cancelled by attending physician."
        : vStatus === "Finalized"
          ? "Prescription finalized for pharmacy dispensing."
          : "Initial clinical draft.")

    return {
      version: v.versionNumber || 1,
      versionNumber: v.versionNumber || 1,
      status: vStatus,
      at: v.createdAt || rx.updatedAt || new Date().toISOString(),
      by: v.createdByDoctorName || rx.doctorName || "Attending Physician",
      diagnosis: v.diagnosis || rx.diagnosis || "",
      note,
      items: [item],
    }
  })

  // If versions array was empty, synthesize v1 from summary
  if (versions.length === 0) {
    versions.push({
      version: 1,
      versionNumber: 1,
      status: normalizedStatus,
      at: rx.updatedAt || rx.createdAt || new Date().toISOString(),
      by: rx.doctorName || "Attending Physician",
      diagnosis: rx.diagnosis || "",
      note: normalizedStatus === "Cancelled" ? rx.cancellationReason : "Clinical prescription record",
      items: [
        {
          name: rx.summary || "Prescribed Medication",
          strength: "",
          dosage: "As directed",
          route: "Oral",
          frequency: "Daily",
          duration: "30 days",
          instructions: "Follow clinical instructions.",
        },
      ],
    })
  }

  return {
    ...rx,
    id: rx.id,
    displayId: rx.prescriptionCode || `RX-${rx.id}`,
    prescriptionCode: rx.prescriptionCode || `RX-${rx.id}`,
    status: normalizedStatus,
    updatedAt: rx.updatedAt || rx.createdAt || new Date().toISOString(),
    versions,
  }
}

export const prescriptionService = {
  async listPrescriptions(status = null) {
    const endpoint = status && status !== "ALL" ? `/prescriptions?status=${status}` : "/prescriptions"
    const data = await api.get(endpoint)
    return Array.isArray(data) ? data.map(normalizePrescription) : []
  },

  async getPrescription(id) {
    const data = await api.get(`/prescriptions/${id}`)
    return normalizePrescription(data)
  },

  async createPrescription(payload) {
    const backendPayload = {
      patientId: Number(payload.patientId),
      diagnosis: payload.diagnosis,
      medicationName: payload.medicationName,
      strength: payload.strength,
      dosage: payload.dosage,
      route: payload.route || "Oral",
      frequency: payload.frequency,
      duration: payload.duration,
      instructions: payload.instructions || "",
      saveAsDraft: Boolean(payload.saveAsDraft),
    }
    const data = await api.post("/prescriptions", backendPayload)
    return normalizePrescription(data)
  },

  async updateDraft(id, payload) {
    const backendPayload = {
      diagnosis: payload.diagnosis,
      medicationName: payload.medicationName,
      strength: payload.strength,
      dosage: payload.dosage,
      route: payload.route || "Oral",
      frequency: payload.frequency,
      duration: payload.duration,
      instructions: payload.instructions || "",
      finalizeImmediately: Boolean(payload.finalizeImmediately),
    }
    const data = await api.put(`/prescriptions/${id}/draft`, backendPayload)
    return normalizePrescription(data)
  },

  async finalizePrescription(id) {
    const data = await api.post(`/prescriptions/${id}/finalize`, {})
    return normalizePrescription(data)
  },

  async amendPrescription(id, payload) {
    const backendPayload = {
      amendmentReason: payload.amendmentReason || payload.amendmentNote || "Clinical amendment to prescription",
      diagnosis: payload.diagnosis,
      medicationName: payload.medicationName,
      strength: payload.strength,
      dosage: payload.dosage,
      route: payload.route || "Oral",
      frequency: payload.frequency,
      duration: payload.duration,
      instructions: payload.instructions || "",
    }
    const data = await api.post(`/prescriptions/${id}/amend`, backendPayload)
    return normalizePrescription(data)
  },

  async cancelPrescription(id, cancellationReason) {
    const data = await api.post(`/prescriptions/${id}/cancel`, { cancellationReason })
    return normalizePrescription(data)
  },

  async getVersions(id) {
    return api.get(`/prescriptions/${id}/versions`)
  },
}
