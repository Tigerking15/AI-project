import { useMemo, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import { callOpenRouter } from '../services/legalChatChain'
import { getTimestamp } from '../utils'

const CHAT_PLACEHOLDER = 'Ask anything about this document: obligations, penalties, risks, rights...'

const INITIAL_TRACE = [
  'Step 1: Build system prompt with document context',
  'Step 2: Append user message to conversation memory',
  'Step 3: Invoke LangChain chain (OpenRouter model)',
  'Step 4: Append assistant response to memory',
]

export default function LegalChatbot({ documentContext, disabled }) {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'I am ready. Ask me anything about the analyzed legal document.',
      ts: getTimestamp(),
    },
  ])
  const [draft, setDraft] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [chatError, setChatError] = useState('')
  const [showChain, setShowChain] = useState(false)
  const [chainTrace, setChainTrace] = useState([])

  const conversation = useMemo(
    () => messages.filter((m) => m.role === 'user' || m.role === 'assistant').map(({ role, content }) => ({ role, content })),
    [messages],
  )

  async function sendMessage() {
    const text = draft.trim()
    if (!text || disabled || isSending) return

    setChatError('')
    setIsSending(true)

    const userMessage = { role: 'user', content: text, ts: getTimestamp() }
    const history = [...conversation, userMessage]

    setMessages((prev) => [...prev, userMessage])
    setDraft('')
    setChainTrace(INITIAL_TRACE.map((line, idx) => ({ line, active: idx < 2 })))

    try {
      const reply = await callOpenRouter({
        documentText: documentContext,
        history: history.slice(0, -1),
        userText: text,
      })

      setChainTrace(INITIAL_TRACE.map((line) => ({ line, active: true })))
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: reply.trim(), ts: getTimestamp() },
      ])
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      setChatError(msg)
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: `I could not process that request. ${msg}`,
          ts: getTimestamp(),
        },
      ])
      setChainTrace(INITIAL_TRACE.map((line, idx) => ({ line, active: idx < 3 })))
    } finally {
      setIsSending(false)
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    sendMessage()
  }

  return (
    <section className="card chatbot-card">
      <div className="card-title"><em className="num">3</em> Document Chatbot (LangChain)</div>
      <p className="chatbot-help">OpenRouter key loaded from `.env` automatically.</p>

      <div className="chat-window">
        {messages.map((msg, index) => (
          <div className={`chat-msg ${msg.role}`} key={`${msg.ts}-${index}`}>
            <div className="chat-meta">[{msg.ts}] {msg.role === 'user' ? 'You' : 'LegalChat'}</div>
            <div className="chat-content">
              <ReactMarkdown>{msg.content}</ReactMarkdown>
            </div>
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="chat-input-row">
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={disabled ? 'Analyze a document first to enable chat.' : CHAT_PLACEHOLDER}
          disabled={disabled || isSending}
        />
        <button type="submit" className="submit-btn chat-send-btn" disabled={disabled || isSending || !draft.trim()}>
          {isSending ? 'Thinking...' : 'Send Question'}
        </button>
      </form>

      <button
        type="button"
        className="chain-toggle"
        onClick={() => setShowChain((v) => !v)}
      >
        {showChain ? 'Hide Chain' : 'Show Chain'}
      </button>

      {showChain && (
        <div className="agent-trace" style={{ marginTop: '12px' }}>
          {(chainTrace.length ? chainTrace : INITIAL_TRACE.map((line) => ({ line, active: false }))).map((step, i) => (
            <div className={`trace-line${step.active ? ' active' : ''}`} key={i}>
              <span className="ts">[{i + 1}]</span>
              <span>{step.line}</span>
            </div>
          ))}
        </div>
      )}

      {chatError && (
        <div className="error-box" style={{ marginTop: '12px' }}>
          <strong>! Chat Error</strong>
          <p>{chatError}</p>
        </div>
      )}
    </section>
  )
}
