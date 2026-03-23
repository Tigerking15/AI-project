import { useState, useRef } from 'react'

function formatSize(bytes) {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / 1024 / 1024).toFixed(1) + ' MB'
}

export default function FileUpload({ selectedFile, onFileSelect, onFileRemove, onError }) {
  const [dragover, setDragover] = useState(false)
  const fileInputRef = useRef(null)

  function handleFile(file) {
    const allowed = ['application/pdf', 'text/plain', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
    if (!allowed.includes(file.type) && !file.name.match(/\.(pdf|txt|docx)$/i)) {
      onError('Unsupported file type. Please upload a PDF, TXT, or DOCX file.')
      return
    }
    onFileSelect(file)
  }

  function handleDrop(e) {
    e.preventDefault()
    setDragover(false)
    if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0])
  }

  function handleDragOver(e) {
    e.preventDefault()
    setDragover(true)
  }

  function handleRemove() {
    onFileRemove()
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  return (
    <div className="card">
      <div className="card-title"><em className="num">1</em> Upload Legal Document</div>
      <div
        className={`dropzone${dragover ? ' dragover' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={() => setDragover(false)}
        onDrop={handleDrop}
      >
        <input
          type="file"
          ref={fileInputRef}
          accept=".pdf,.txt,.docx"
          onChange={(e) => { if (e.target.files[0]) handleFile(e.target.files[0]) }}
        />
        <span className="dropzone-icon">[+]</span>
        <div className="dropzone-text"><strong>Drop your document here</strong> or click to browse</div>
        <div className="dropzone-hint">Supports PDF / TXT / DOCX</div>
      </div>
      {selectedFile && (
        <div className="file-selected">
          <span className="file-icon">[F]</span>
          <div>
            <div className="file-name">{selectedFile.name}</div>
            <div className="file-size">{formatSize(selectedFile.size)}</div>
          </div>
          <button className="remove-file" onClick={handleRemove}>X</button>
        </div>
      )}
    </div>
  )
}
