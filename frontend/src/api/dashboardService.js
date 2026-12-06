import { api } from "./client.js"

export const dashboardService = {
  async getSummary() {
    return api.get("/dashboard/summary")
  },
}
