import { api } from "./client.js"

export const auditService = {
  async getRecentLogs() {
    const data = await api.get("/audit")
    return Array.isArray(data)
      ? data.map((log) => ({
          id: `act-${log.id}`,
          time: log.timestamp ? new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "Recently",
          type: log.performedByRole === "ADMIN" ? "Admin" : log.performedByRole === "DOCTOR" ? "Prescription" : "Patient",
          badge: log.action || "Audit",
          desc: log.details || `${log.action} on ${log.resourceType} #${log.resourceId}`,
          actor: log.performedByEmail || "System",
        }))
      : []
  },
}
