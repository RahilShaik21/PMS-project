import { useState } from "react"



export default function LoginPage({ onLogin, onOpenRegistrationInfo }) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")
  const [fieldErrors, setFieldErrors] = useState({})

  function validate() {
    const errs = {}
    const cleanEmail = email.trim()

    if (!cleanEmail) {
      errs.email = "Email address is required."
    } else if (!cleanEmail.includes("@") || !cleanEmail.includes(".")) {
      errs.email = "Please enter a valid email address."
    }

    if (!password) {
      errs.password = "Password is required."
    }

    setFieldErrors(errs)
    return Object.keys(errs).length === 0
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setErrorMessage("")

    if (!validate()) {
      return
    }

    setIsLoading(true)
    try {
      await onLogin(email.trim(), password)
      // On success, parent App navigates based on authenticated response
    } catch (err) {
      setErrorMessage(
        err.message || "Invalid credentials. Please verify your email and password."
      )
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="login-screen-wrapper">
      <div className="login-container">
        {/* Medical Branding Header */}
        <header className="login-brand-header">
          <div className="login-logo-cross" aria-hidden="true">+</div>
          <h1 className="login-title">Prescription Management System</h1>
          <p className="login-subtitle">
            Secure Clinical Portal & Electronic Prescription System
          </p>
        </header>

        {/* Primary Login Card */}
        <div className="login-card-content">
          <div className="login-form-heading">
            <h2>Account Sign In</h2>
            <p className="login-form-sub">
              Enter your clinical or patient credentials to access your authorized workspace.
            </p>
          </div>

          {/* Error Alert */}
          {errorMessage ? (
            <div className="login-error-alert" role="alert" aria-live="assertive">
              <span className="error-icon" aria-hidden="true">⚠️</span>
              <div>
                <strong>Authentication Failed</strong>
                <p>{errorMessage}</p>
              </div>
            </div>
          ) : null}

          {/* Form */}
          <form onSubmit={handleSubmit} noValidate className="login-auth-form">
            <div className="form-field">
              <label htmlFor="login-email" className="field-label">
                Official Email Address <span className="required-mark">*</span>
              </label>
              <div className="input-with-icon">
                <span className="input-lead-icon" aria-hidden="true">✉</span>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  disabled={isLoading}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: "" }))
                    if (errorMessage) setErrorMessage("")
                  }}
                  placeholder="e.g. name@pms-clinic.org or patient@email.com"
                  className={fieldErrors.email ? "input-error" : ""}
                  required
                />
              </div>
              {fieldErrors.email ? (
                <span className="field-error-text" role="alert">
                  {fieldErrors.email}
                </span>
              ) : null}
            </div>

            <div className="form-field">
              <div className="password-label-row">
                <label htmlFor="login-password" className="field-label">
                  Password <span className="required-mark">*</span>
                </label>
                <button
                  type="button"
                  className="btn-toggle-password"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? "👁️ Hide" : "👁️‍🗨️ Show"}
                </button>
              </div>
              <div className="input-with-icon">
                <span className="input-lead-icon" aria-hidden="true">🔒</span>
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  disabled={isLoading}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: "" }))
                    if (errorMessage) setErrorMessage("")
                  }}
                  placeholder="Enter your account password"
                  className={fieldErrors.password ? "input-error" : ""}
                  required
                />
              </div>
              {fieldErrors.password ? (
                <span className="field-error-text" role="alert">
                  {fieldErrors.password}
                </span>
              ) : null}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="action-btn action-btn-primary btn-login-submit"
            >
              {isLoading ? (
                <>
                  <span className="btn-spinner" aria-hidden="true"></span>
                  <span>Authenticating...</span>
                </>
              ) : (
                <span>Sign In to PMS Portal &rarr;</span>
              )}
            </button>
          </form>

          {/* Registration Info Link */}
          <div className="login-footer-links">
            <p>
              Don't have an active clinical or patient account?{" "}
              <button
                type="button"
                className="btn-text-link"
                onClick={onOpenRegistrationInfo}
              >
                Account Registration & Access Policy
              </button>
            </p>
          </div>

        </div>

        {/* Security and Governance notice */}
        <footer className="login-security-notice">
          <span className="info-icon" aria-hidden="true">&#9432;</span>
          <p>
            <strong>Healthcare System Security:</strong> Roles and permissions are strictly enforced
            by authenticated backend identity records. Unauthorized access attempts are monitored and logged.
          </p>
        </footer>
      </div>
    </div>
  )
}
