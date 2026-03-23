export default function ErrorBox({ message, visible }) {
  if (!visible) return null
  return (
    <div className="error-box" style={{ display: 'block' }}>
      <strong>! Error</strong>
      <p>{message}</p>
    </div>
  )
}
