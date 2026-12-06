/**
 * API Client for Prescription Management System (PMS)
 * Configured for Spring Boot REST API integration (Spring Security + MySQL).
 * Handles authentication headers, request formatting, and standard error parsing.
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api"

class ApiError extends Error {
  constructor(message, status, data = null) {
    super(message)
    this.name = "ApiError"
    this.status = status
    this.data = data
  }
}

export async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`
  const token = sessionStorage.getItem("pms_auth_token")

  const headers = {
    "Content-Type": "application/json",
    Accept: "application/json",
    ...options.headers,
  }

  if (token) {
    headers["Authorization"] = `Bearer ${token}`
  }

  const config = {
    ...options,
    headers,
    credentials: "same-origin", // Supports HttpOnly session cookies if used by Spring Security
  }

  try {
    const response = await fetch(url, config)

    // Handle 204 No Content
    if (response.status === 204) {
      return null
    }

    const data = await response.json().catch(() => null)

    if (!response.ok) {
      const errorMessage =
        data?.message ||
        data?.error ||
        `Request failed with status ${response.status} (${response.statusText})`
      throw new ApiError(errorMessage, response.status, data)
    }

    return data
  } catch (error) {
    if (error instanceof ApiError) {
      throw error
    }
    // Network error / connection refused (backend not yet running)
    throw new ApiError(
      "Unable to connect to PMS server. The backend service may be offline or starting up.",
      0,
      { originalError: error.message },
    )
  }
}

export const api = {
  get: (endpoint, options) => request(endpoint, { ...options, method: "GET" }),
  post: (endpoint, body, options) =>
    request(endpoint, {
      ...options,
      method: "POST",
      body: JSON.stringify(body),
    }),
  put: (endpoint, body, options) =>
    request(endpoint, {
      ...options,
      method: "PUT",
      body: JSON.stringify(body),
    }),
  delete: (endpoint, options) =>
    request(endpoint, { ...options, method: "DELETE" }),
}
