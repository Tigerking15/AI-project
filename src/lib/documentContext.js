import { cleanHtmlTags } from '../utils'

function safeJsonParse(text) {
  try {
    const match = String(text).match(/\{[\s\S]*\}/)
    if (!match) return null
    return JSON.parse(match[0])
  } catch {
    return null
  }
}

function fromStructuredData(data) {
  const parts = []

  if (data.document_summary) {
    parts.push(`Document Summary:\n${cleanHtmlTags(data.document_summary)}`)
  }

  if (Array.isArray(data.clauses) && data.clauses.length > 0) {
    const clauseText = data.clauses
      .map((clause, index) => {
        const no = clause.clause_number || index + 1
        const title = clause.title || `Clause ${no}`
        const risk = clause.risk_level || 'low'
        const simplified = cleanHtmlTags(clause.simplified || '')
        const original = cleanHtmlTags(clause.original_excerpt || '')

        return [
          `Clause ${no}: ${title} (risk: ${risk})`,
          simplified ? `Simplified: ${simplified}` : '',
          original ? `Original: ${original}` : '',
        ]
          .filter(Boolean)
          .join('\n')
      })
      .join('\n\n')

    parts.push(`Clauses:\n${clauseText}`)
  }

  if (data.overall_risk_assessment) {
    parts.push(`Overall Risk Assessment:\n${cleanHtmlTags(data.overall_risk_assessment)}`)
  }

  return parts.join('\n\n').trim()
}

export function buildDocumentContext(rawResult) {
  if (!rawResult) return ''

  const textOutput = typeof rawResult === 'string'
    ? rawResult
    : rawResult?.data || rawResult?.output || JSON.stringify(rawResult, null, 2)

  const data = safeJsonParse(textOutput)

  if (data?.clauses && Array.isArray(data.clauses)) {
    return fromStructuredData(data)
  }

  return cleanHtmlTags(textOutput)
}
