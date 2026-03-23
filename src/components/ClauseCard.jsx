import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import { escHtml } from '../utils'

export default function ClauseCard({ clause, index }) {
  const [open, setOpen] = useState(false)
  const risk = clause.risk_level || 'low'

  // Show title in preview if available, otherwise first bit of simplified
  const preview = clause.title
    || (clause.simplified ? clause.simplified.substring(0, 120) + '…' : 'Click to expand')

  return (
    <div className={`clause-card ${risk}${open ? ' open' : ''}`}>
      <div className="clause-header" onClick={() => setOpen(!open)}>
        <span className="clause-num">&sect; {clause.clause_number || index + 1}</span>
        <span className="clause-simplified-preview">
          {preview}
        </span>
        <span className={`risk-badge risk-${risk}`} style={{ fontSize: '10px', padding: '2px 8px' }}>{risk}</span>
        <button className="clause-toggle" onClick={(e) => { e.stopPropagation(); setOpen(!open); }}>▾</button>
      </div>
      {open && (
        <div className="clause-body" style={{ display: 'block' }}>
          {clause.original_excerpt && (
            <div className="clause-original">
              <strong>Original Text</strong>
              {clause.original_excerpt}
            </div>
          )}
          <div className="chat-content" style={{ fontSize: '14px', lineHeight: 1.7, color: 'var(--text)', marginBottom: '12px' }}>
            <ReactMarkdown>{clause.simplified || ''}</ReactMarkdown>
          </div>
          <div className="clause-tags">
            {(clause.key_obligations || []).map((o, i) => (
              <span className="tag tag-obligation" key={`obl-${i}`}>Must: {o}</span>
            ))}
            {(clause.key_rights || []).map((r, i) => (
              <span className="tag tag-right" key={`rgt-${i}`}>Can: {r}</span>
            ))}
            {(clause.red_flags || []).map((f, i) => (
              <span className="tag tag-redflag" key={`flg-${i}`}>! {f}</span>
            ))}
            {(clause.complex_terms_found || []).map((t, i) => (
              <span className="tag tag-term" key={`trm-${i}`}>{t}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

