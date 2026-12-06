/**
 * Authentication Service for Prescription Management System (PMS)
 * Directly integrated with Spring Boot REST API (/api/auth/*, /api/admin/accounts).
 * Session tokens stored securely in sessionStorage.
 */

import { api } from "./client.js"

const SESSION_KEY = "pms_authenticated_user"
const TOKEN_KEY = "pms_auth_token"

function normalizeUser(user) {
  if (!user) return null
  const rawRole = String(user.role || "").toUpperCase()
  const role =
    rawRole === "ADMIN"
      ? "Admin"
      : rawRole === "DOCTOR"
        ? "Doctor"
        : rawRole === "PATIENT"
          ? "Patient"
          : user.role

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role,
    phone: user.phone || "",
    title: user.title || (role === "Doctor" ? "Attending Physician" : role === "Admin" ? "Clinic Administrator" : "Registered Patient"),
    department: user.department || "",
    specialty: user.specialty || "",
    patientId: user.patientId != null ? user.patientId : (role === "Patient" ? user.id : null),
    doctorId: user.doctorId != null ? user.doctorId : (role === "Doctor" ? user.id : null),
    assignedDoctorId: user.assignedDoctorId || null,
    mustChangePassword: Boolean(user.mustChangePassword),
    note: user.note || `${role} account at PMS Clinic`,
    authenticatedAt: new Date().toISOString(),
  }
}

export const authService = {
  /**
   * Authenticate with email and password against the live backend API.
   */
  async login(email, password) {
    const cleanEmail = email.trim().toLowerCase()
    const cleanPassword = password.trim()

    if (!cleanEmail || !cleanPassword) {
      throw new Error("Both email address and password are required.")
    }

    const response = await api.post("/auth/login", {
      email: cleanEmail,
      password: cleanPassword,
    })

    if (!response || !response.token || !response.user) {
      throw new Error("Authentication failed: invalid response from PMS backend.")
    }

    const authenticatedUser = normalizeUser(response.user)
    sessionStorage.setItem(TOKEN_KEY, response.token)
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(authenticatedUser))
    sessionStorage.setItem("pms_backend_mode", "live")

    return {
      user: authenticatedUser,
      token: response.token,
      isLiveBackend: true,
    }
  },

  /**
   * Terminate current session.
   */
  async logout() {
    try {
      await api.post("/auth/logout", {}).catch(() => {})
    } finally {
      sessionStorage.removeItem(SESSION_KEY)
      sessionStorage.removeItem(TOKEN_KEY)
      sessionStorage.removeItem("pms_backend_mode")
    }
  },

  /**
   * Retrieve active authenticated user from session.
   */
  getCurrentUser() {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY)
      return raw ? JSON.parse(raw) : null
    } catch {
      return null
    }
  },

  /**
   * Fetch current authenticated user identity directly from backend /api/auth/me.
   */
  async getMe() {
    const userDto = await api.get("/auth/me")
    const normalized = normalizeUser(userDto)
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(normalized))
    return normalized
  },

  /**
   * Change user password.
   */
  async changePassword(currentPassword, newPassword) {
    return api.post("/auth/change-password", { currentPassword, newPassword })
  },

  /**
   * Provision a new account (Admin only) via live backend API.
   */
  async provisionAccount(newAccountData) {
    const current = authService.getCurrentUser()
    if (!current || current.role !== "Admin") {
      throw new Error("Unauthorized: Only authenticated Clinic Administrators can provision accounts.")
    }

    // Role enum format for backend
    const backendRole =
      newAccountData.role === "Doctor" || newAccountData.role === "DOCTOR"
        ? "DOCTOR"
        : "PATIENT"

    const payload = {
      name: newAccountData.name,
      email: newAccountData.email.trim().toLowerCase(),
      phone: newAccountData.phone,
      role: backendRole,
      specialty: newAccountData.specialty || null,
      department: newAccountData.department || null,
      licenseNumber: newAccountData.licenseNumber || null,
      dateOfBirth: newAccountData.dateOfBirth || null,
      address: newAccountData.address || null,
      assignedDoctorId: newAccountData.assignedDoctorId ? Number(newAccountData.assignedDoctorId) : null,
    }

    const created = await api.post("/admin/accounts", payload)
    return normalizeUser(created)
  },
}
