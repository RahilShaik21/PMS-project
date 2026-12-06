import { api } from "./client.js"

export const doctorService = {
  async listDoctors() {
    const data = await api.get("/doctors")
    return Array.isArray(data)
      ? data.map((d) => ({
          id: d.id,
          userId: d.userId,
          name: d.name,
          email: d.email || "",
          phone: d.phone || "",
          specialty: d.specialty || "General Medicine",
          department: d.department || "Outpatient Clinic",
          licenseNumber: d.licenseNumber || "",
        }))
      : []
  },

  async getDoctor(id) {
    return api.get(`/doctors/${id}`)
  },
}
