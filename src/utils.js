export function escHtml(str) {
  if (!str) return ''
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

// Convert <br> tags to newlines and strip other HTML tags
export function cleanHtmlTags(str) {
  if (!str) return ''
  return String(str)
    .replace(/<br\s*\/?>/gi, '\n')   // <br>, <br/>, <br /> → newline
    .replace(/<[^>]+>/g, '')          // strip all other HTML tags
}

export function detectRisk(text) {
  const t = text.toLowerCase()
  if (t.includes('liquidated damages') || t.includes('indemnif') || t.includes('immediately') || t.includes('waive')) return 'high'
  if (t.includes('confidential') || t.includes('interest') || t.includes('termination') || t.includes('solicit')) return 'medium'
  return 'low'
}

export function detectOverallRisk(data) {
  if (!data.clauses) return 'low'
  const counts = { high: 0, medium: 0, low: 0 }
  data.clauses.forEach(c => counts[c.risk_level || 'low']++)
  if (counts.high > 0) return 'high'
  if (counts.medium > 1) return 'medium'
  return 'low'
}

export function parseMarkdownClauses(text) {
  const clauses = []

  // Strategy 1: Split on **N. Title** patterns (handles continuous text from n8n)
  // This regex finds all occurrences of **N. Title** in the text
  const sectionSplitRegex = /\*\*(\d+)\.\s+([^*]+?)\*\*/g
  const sectionMatches = []
  let m
  while ((m = sectionSplitRegex.exec(text)) !== null) {
    sectionMatches.push({
      clause_number: parseInt(m[1]),
      title: m[2].trim(),
      startIndex: m.index,
      endIndex: m.index + m[0].length
    })
  }

  if (sectionMatches.length > 0) {
    sectionMatches.forEach((section, i) => {
      // Get the body text between this section header and the next one
      const bodyStart = section.endIndex
      const bodyEnd = i < sectionMatches.length - 1
        ? sectionMatches[i + 1].startIndex
        : text.length
      let body = text.substring(bodyStart, bodyEnd).trim()

      // Clean up: convert HTML tags first
      body = cleanHtmlTags(body)
      
      // Collapse all excess whitespace and random newlines into single spaces
      body = body.replace(/\s+/g, ' ').trim()

      // Now insert proper newlines only before bullet points
      body = body
        .replace(/^\s*•\s*/g, '')         // remove leading bullet on first line
        .replace(/\s*•\s*/g, '\n• ')      // formalize bullet points with newlines
        .trim()

      clauses.push({
        clause_number: section.clause_number,
        title: section.title,
        simplified: body,
        risk_level: detectRisk(body)
      })
    })
    return clauses
  }

  // Strategy 2: Try newline-separated numbered sections
  const sectionRegex = /\*?\*?(\d+)\.\s+([^\n*]+)\*?\*?\s*[|\n]([^|*\d][^\n]*(?:\n(?![*\d])[^\n]*)*)/gm
  let match
  while ((match = sectionRegex.exec(text)) !== null) {
    clauses.push({
      clause_number: parseInt(match[1]),
      title: match[2].trim(),
      simplified: match[3].replace(/<br>/g, ' ').replace(/\|/g, '').trim(),
      risk_level: detectRisk(match[3])
    })
  }

  // Strategy 3: Try pipe-separated table rows
  if (clauses.length === 0) {
    const rows = text.split('\n').filter(l => l.includes('|') && !l.includes('---'))
    rows.forEach((row, i) => {
      if (i === 0) return
      const cols = row.split('|').map(c => c.trim()).filter(Boolean)
      if (cols.length >= 2) {
        clauses.push({
          clause_number: i,
          title: cols[0].replace(/\*\*/g, ''),
          simplified: cols[cols.length - 1],
          risk_level: 'medium'
        })
      }
    })
  }

  return clauses
}

export function getTimestamp() {
  return new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })
}
