export default function QueryInput({ query, setQuery }) {
  return (
    <div className="card">
      <div className="card-title">
        <em className="num">2</em> Ask a Specific Question{' '}
        <span style={{ fontSize: '11px', fontWeight: 400, color: 'var(--text-dimmer)', fontStyle: 'normal', fontFamily: 'var(--font-mono)', textTransform: 'uppercase' }}>
          (optional)
        </span>
      </div>
      <label className="field-label">Specific Question or Focus Area</label>
      <textarea
        id="query"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="e.g. What are my termination rights? / Explain the liability clause / What happens if I breach this contract?"
      />
    </div>
  )
}
