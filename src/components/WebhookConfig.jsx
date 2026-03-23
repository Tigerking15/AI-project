export default function WebhookConfig({ webhookUrl, setWebhookUrl }) {
  return (
    <div className="card" id="config-card">
      <div className="card-title"><em className="num">*</em> Webhook URL</div>
      <label className="field-label">Your n8n Cloud Webhook URL</label>
      <input
        type="url"
        id="webhook-url"
        value={webhookUrl}
        onChange={(e) => setWebhookUrl(e.target.value)}
        placeholder="https://yourname.app.n8n.cloud/webhook/legal-simplifier"
      />
      <p style={{ fontSize: '11px', color: 'var(--text-dimmer)', marginTop: '8px', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
        Paste the Production URL from your n8n Webhook node
      </p>
    </div>
  )
}
