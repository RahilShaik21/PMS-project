import { api } from "./client.js"

export function normalizePatient(patient) {
  if (!patient) return null
  return {
    ...patient,
    id: patient.id,
    name: patient.name,
    email: patient.email || "",
    phone: patient.phone || "",
    dateOfBirth: patient.dateOfBirth ? String(patient.dateOfBirth) : "",
    address: patient.address || "",
    accountStatus: patient.accountStatus || "Active",
    assignedDoctorId: patient.assignedDoctorId,
    assignedDoctorName: patient.assignedDoctorName || "Assigned Physician",
  }
}

export const patientService = {
  async listPatients() {
    const data = await api.get("/patients")
    return Array.isArray(data) ? data.map(normalizePatient) : []
  },

  async getPatient(id) {
    const data = await api.get(`/patients/${id}`)
    return normalizePatient(data)
  },

  async updatePatient(id, data) {
    const payload = {
      name: data.name,
      email: data.email,
      phone: data.phone,
      dateOfBirth: data.dateOfBirth,
      address: data.address,
      assignedDoctorId: data.assignedDoctorId ? Number(data.assignedDoctorId) : null,
    }
    const res = await api.put(`/patients/${id}`, payload)
    return normalizePatient(res)
  },
}
