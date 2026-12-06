export default function StatusBadge({ status, version }) {
  const norm = String(status || "draft").toLowerCase()

  return (
    <span className={`status-badge badge-${norm}`}>
      <span className="badge-dot" aria-hidden="true"></span>
      <span className="badge-text">{status}</span>
      {version !== undefined && version !== null ? (
        <span className="badge-version">v{version}</span>
      ) : null}
    </span>
  )
}
