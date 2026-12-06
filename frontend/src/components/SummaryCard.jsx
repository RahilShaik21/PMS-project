export default function SummaryCard({ label, value, hint, accent = "navy", onClick }) {
  const isClickable = typeof onClick === "function"

  return (
    <article
      className={`summary-card card-accent-${accent} ${isClickable ? "clickable" : ""}`}
      onClick={onClick}
      role={isClickable ? "button" : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onKeyDown={(e) => {
        if (isClickable && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault()
          onClick()
        }
      }}
    >
      <div className="summary-header">
        <p className="summary-label">{label}</p>
      </div>
      <p className="summary-value">{value}</p>
      {hint ? <p className="summary-hint">{hint}</p> : null}
      {isClickable ? <span className="card-click-hint">Click to view &rarr;</span> : null}
    </article>
  )
}
