import ClauseCard from './ClauseCard'
import { escHtml, cleanHtmlTags, detectOverallRisk, parseMarkdownClauses } from '../utils'

function StructuredResults({ data }) {
  const overallRisk = detectOverallRisk(data)
  const clauseCount = data.total_clauses || data.clauses.length
  const highRiskCount = data.clauses.filter(c => c.risk_level === 'high').length

  return (
    <>
      <div className="results-header">
        <div>
          <div className="results-title">Analysis Complete</div>
          <div className="results-meta">
            <span>{clauseCount}</span> clauses / <span>{highRiskCount}</span> high-risk / powered by <span>Groq Llama 3</span>
          </div>
        </div>
      </div>
      {data.document_summary && (
        <div className="doc-summary">
          <strong>Document Summary</strong>
          {escHtml(data.document_summary)}
        </div>
      )}
      <div className="risk-bar">
        <span className="risk-bar-label">Overall Risk</span>
        <span className={`risk-badge risk-${overallRisk}`}>{overallRisk.toUpperCase()}</span>
        <span className="risk-assessment-text">{escHtml(data.overall_risk_assessment || 'Review all highlighted clauses carefully.')}</span>
      </div>
      <div className="clauses-grid">
        {data.clauses.map((clause, i) => (
          <ClauseCard key={i} clause={clause} index={i} />
        ))}
      </div>
    </>
  )
}

function MarkdownResults({ textOutput }) {
  const clauses = parseMarkdownClauses(textOutput)
  const highCount = clauses.filter(c => c.risk_level === 'high').length

  return (
    <>
      <div className="results-header">
        <div>
          <div className="results-title">Analysis Complete</div>
          <div className="results-meta">
            <span>{clauses.length || '?'}</span> clauses identified /
            powered by <span>Groq Llama 3</span> via n8n
          </div>
        </div>
      </div>

      {clauses.length > 0 && (
        <>
          <div className="risk-bar">
            <span className="risk-bar-label">Overall Risk</span>
            <span className={`risk-badge risk-${highCount > 0 ? 'high' : 'medium'}`}>
              {highCount > 0 ? 'HIGH' : 'MEDIUM'}
            </span>
            <span className="risk-assessment-text">Review highlighted clauses carefully before signing.</span>
          </div>
          <div className="clauses-grid">
            {clauses.map((clause, i) => (
              <ClauseCard key={i} clause={clause} index={i} />
            ))}
          </div>
        </>
      )}

      <div style={{ marginTop: '20px' }}>
        <details className="agent-reasoning" open>
          <summary>Full Agent Response</summary>
          <div style={{
            marginTop: '12px', fontSize: '12px', lineHeight: 1.8,
            color: 'var(--text-dim)', whiteSpace: 'pre-wrap',
            fontFamily: 'var(--font-mono)', maxHeight: '500px', overflowY: 'auto'
          }}>
            {cleanHtmlTags(textOutput)}
          </div>
        </details>
      </div>
    </>
  )
}

export default function Results({ raw }) {
  if (!raw) return null

  let textOutput = ''
  let data = null

  if (typeof raw === 'string') {
    textOutput = raw
  } else if (typeof raw === 'object') {
    textOutput = raw.data || raw.output || JSON.stringify(raw, null, 2)
  }

  // Try to parse as JSON
  try {
    const jsonMatch = textOutput.match(/\{[\s\S]*\}/)
    if (jsonMatch) data = JSON.parse(jsonMatch[0])
  } catch (e) { data = null }

  // Structured JSON with clauses array
  if (data && data.clauses && Array.isArray(data.clauses)) {
    return <StructuredResults data={data} />
  }

  // Markdown/text fallback
  return <MarkdownResults textOutput={textOutput} />
}
