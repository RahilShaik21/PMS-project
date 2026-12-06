import { useState } from "react"

export default function Sidebar({ user, page, onNavigate, onLogout }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const currentNav = page === "detail" ? "prescriptions" : page

  const isPatient = user.role === "Patient"
  const isDoctor = user.role === "Doctor"

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: "⊞" },
    {
      id: "patients",
      label: isPatient ? "My Health Record" : isDoctor ? "Assigned Patients" : "Patient Registry",
      icon: "👥",
    },
    {
      id: "prescriptions",
      label: isPatient ? "My Prescriptions" : isDoctor ? "Prescriptions" : "Prescription Audit",
      icon: "📋",
    },
    { id: "profile", label: "Profile & Access", icon: "👤" },
  ]

  function handleSelect(id) {
    onNavigate(id)
    setMobileOpen(false)
  }

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="mobile-header">
        <div className="mobile-brand">
          <span className="medical-cross-icon" aria-hidden="true">+</span>
          <strong>PMS Medical Portal</strong>
        </div>
        <div className="mobile-controls">
          <span className={`role-tag role-tag-${user.role.toLowerCase()}`}>{user.role}</span>
          <button
            type="button"
            className="mobile-menu-toggle"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {/* Main Sidebar */}
      <aside className={`sidebar ${mobileOpen ? "mobile-open" : ""}`}>
        <div className="sidebar-brand-wrapper">
          <div className="brand-logo">
            <span className="brand-cross" aria-hidden="true">+</span>
            <div className="brand-text">
              <span className="brand-name">PMS Medical</span>
              <span className="brand-edition">Prescription System</span>
            </div>
          </div>
        </div>

        <div className="current-user-card">
          <div className="user-avatar" aria-hidden="true">
            {user.name.charAt(0)}
          </div>
          <div className="user-details">
            <span className="user-name">{user.name}</span>
            <div className="user-role-badge-row">
              <span className={`role-tag role-tag-${user.role.toLowerCase()}`}>{user.role}</span>
              <span className="user-id-caption">{user.id}</span>
            </div>
          </div>
        </div>

        <nav className="sidebar-navigation" aria-label="Main Navigation">
          <p className="nav-section-label">Authorized Workspace</p>
          <ul className="nav-list">
            {navItems.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className={`nav-link ${currentNav === item.id ? "active" : ""}`}
                  onClick={() => handleSelect(item.id)}
                  aria-current={currentNav === item.id ? "page" : undefined}
                >
                  <span className="nav-icon" aria-hidden="true">{item.icon}</span>
                  <span className="nav-label">{item.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="sidebar-footer">
          <div className="demo-disclaimer-pill">
            <span className="demo-dot"></span> Authenticated Session
          </div>
          <button
            type="button"
            className="logout-button"
            onClick={onLogout}
            title="Terminate session and sign out"
          >
            <span className="logout-icon" aria-hidden="true">&#x21aa;</span>
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Overlay backdrop for mobile */}
      {mobileOpen ? (
        <div
          className="sidebar-backdrop"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      ) : null}
    </>
  )
}
