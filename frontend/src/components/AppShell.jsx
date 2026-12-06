import Sidebar from "./Sidebar";

export default function AppShell({ user, page, onNavigate, onLogout, children }) {
  return (
    <div className="app-shell">
      <Sidebar user={user} page={page} onNavigate={onNavigate} onLogout={onLogout} />
      <div className="workspace">
        <header className="topbar">
          <p className="topbar-kicker">Local demonstration</p>
          <p className="topbar-note">
            Role selection is not secure authentication. Permissions shown here must be enforced by the backend.
          </p>
        </header>
        <main className="content">{children}</main>
      </div>
    </div>
  );
}
