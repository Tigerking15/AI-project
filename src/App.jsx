import { useEffect, useMemo, useRef, useState } from 'react'
import ErrorBox from './components/ErrorBox'
import FileUpload from './components/FileUpload'
import Footer from './components/Footer'
import Header from './components/Header'
import LoadingOverlay from './components/LoadingOverlay'
import LegalChatbot from './components/LegalChatbot'
import Pipeline from './components/Pipeline'
import QueryInput from './components/QueryInput'
import Results from './components/Results'
import WebhookConfig from './components/WebhookConfig'
import { buildDocumentContext } from './lib/documentContext'
import { getTimestamp } from './utils'

const DEFAULT_QUERY = 'Please identify and simplify all clauses in this legal document.'

export default function App() {
  const [webhookUrl, setWebhookUrl] = useState('')
  const [selectedFile, setSelectedFile] = useState(null)
  const [query, setQuery] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [resultRaw, setResultRaw] = useState(null)
  const [traceLog, setTraceLog] = useState([])
  const traceTimeouts = useRef([])
  const documentContext = useMemo(() => buildDocumentContext(resultRaw), [resultRaw])

  const canSubmit = useMemo(() => !isLoading, [isLoading])

  useEffect(() => {
    return () => {
      traceTimeouts.current.forEach((id) => clearTimeout(id))
      traceTimeouts.current = []
    }
  }, [])

  function clearTraceTimers() {
    traceTimeouts.current.forEach((id) => clearTimeout(id))
    traceTimeouts.current = []
  }

  function addTrace(msg, active = false) {
    setTraceLog((prev) => [...prev, { time: getTimestamp(), msg, active }])
  }

  function showError(msg) {
    setErrorMessage(msg)
  }

  function scheduleTrace() {
    const steps = [
      [1200, 'Extract node: parsing document text...'],
      [2800, 'Agent node: reading extracted text...'],
      [4500, 'Search tool: looking up legal terms...'],
      [6500, 'Simplifying each clause...'],
      [9000, 'Formatting final structured response...'],
    ]

    steps.forEach(([delay, msg]) => {
      const timeoutId = setTimeout(() => addTrace(msg), delay)
      traceTimeouts.current.push(timeoutId)
    })
  }

  async function analyzeDocument() {
    const cleanWebhookUrl = webhookUrl.trim()
    const cleanQuery = query.trim()

    if (!cleanWebhookUrl) {
      showError('Please enter your n8n Webhook URL above.')
      return
    }

    if (!selectedFile) {
      showError('Please upload a legal document first.')
      return
    }

    setErrorMessage('')
    setResultRaw(null)
    setIsLoading(true)
    setTraceLog([])
    clearTraceTimers()

    addTrace('Sending document to n8n webhook...', true)
    scheduleTrace()

    const formData = new FormData()
    formData.append('data', selectedFile, selectedFile.name)
    formData.append('query', cleanQuery || DEFAULT_QUERY)

    try {
      const response = await fetch(cleanWebhookUrl, {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      const raw = await response.text()
      addTrace('Response received!', true)
      setResultRaw(raw)
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err)
      addTrace(`ERROR: ${message}`)
      showError(`Could not reach n8n. Make sure your workflow is active and the webhook URL is correct. Error: ${message}`)
    } finally {
      clearTraceTimers()
      setIsLoading(false)
    }
  }

  return (
    <>
      <div className="bg-grid"></div>
      <div className="container">
        <Header />
        <Pipeline />

        <WebhookConfig webhookUrl={webhookUrl} setWebhookUrl={setWebhookUrl} />
        <FileUpload
          selectedFile={selectedFile}
          onFileSelect={setSelectedFile}
          onFileRemove={() => setSelectedFile(null)}
          onError={showError}
        />
        <QueryInput query={query} setQuery={setQuery} />

        <button className="submit-btn" disabled={!canSubmit} onClick={analyzeDocument}>
          <span className="btn-icon">[&gt;]</span>
          {isLoading ? 'Analyzing...' : 'Analyze Document'}
        </button>

        <ErrorBox message={errorMessage} visible={Boolean(errorMessage)} />
        {isLoading && <LoadingOverlay traceLog={traceLog} />}
        {!isLoading && <Results raw={resultRaw} />}
        <LegalChatbot
          documentContext={documentContext}
          disabled={!documentContext || isLoading}
        />

        <Footer />
      </div>
    </>
  )
}
