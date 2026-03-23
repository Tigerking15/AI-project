export default function LoadingOverlay({ traceLog }) {
  return (
    <div className="loading-overlay" style={{ display: 'block' }}>
      <div className="spinner"></div>
      <div className="loading-title">Processing...</div>
      <div className="loading-sub">Extracting clauses / Researching legal terms / Simplifying</div>
      <div className="agent-trace">
        {traceLog.map((entry, i) => (
          <div className={`trace-line${entry.active ? ' active' : ''}`} key={i}>
            <span className="ts">[{entry.time}]</span>
            <span>{entry.msg}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
