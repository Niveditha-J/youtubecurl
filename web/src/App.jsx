import React from 'react'

export default function App(){
  const [url, setUrl] = React.useState('')
  const [shortCode, setShortCode] = React.useState(null)
  const [shortUrl, setShortUrl] = React.useState(null)
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState('')
  const [history, setHistory] = React.useState([])
  const [showHistory, setShowHistory] = React.useState(false)

  React.useEffect(() => {
    loadHistory()
  }, [])

  const loadHistory = async () => {
    try {
      const res = await fetch('/api/history')
      if (res.ok) {
        const data = await res.json()
        setHistory(data)
      }
    } catch (e) {
      console.error('Failed to load history:', e)
    }
  }

  const handleShorten = async () => {
    if (!url.trim()) {
      setError('Please paste a YouTube URL')
      return
    }
    setError('')
    setLoading(true)
    try {
      const res = await fetch('/api/shorten', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url.trim() })
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.detail || 'Failed to shorten URL')
      }
      const data = await res.json()
      setShortCode(data.short_code)
      setShortUrl(data.short_url)
      loadHistory()
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(shortUrl)
    alert('Copied to clipboard!')
  }

  const deleteFromHistory = async (code) => {
    try {
      await fetch(`/api/history/${code}`, { method: 'DELETE' })
      loadHistory()
    } catch (e) {
      console.error('Failed to delete:', e)
    }
  }

  const formatDate = (dateStr) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  return (
    <div className="container">
      <header>
        <h1>MagicURL</h1>
        <p className="tagline">Shorten YouTube URLs instantly</p>
      </header>

      <main>
        <div className="form-group">
          <input
            type="text"
            placeholder="Paste a YouTube URL here..."
            value={url}
            onChange={(e)=>setUrl(e.target.value)}
            onKeyPress={(e)=>e.key==='Enter' && handleShorten()}
          />
          <button onClick={handleShorten} disabled={loading}>
            {loading ? 'Shortening...' : 'Shorten'}
          </button>
        </div>

        {error && <div className="error">{error}</div>}

        {shortUrl && (
          <div className="result">
            <div className="result-item">
              <label>Short URL:</label>
              <div className="copy-group">
                <input type="text" readOnly value={shortUrl} />
                <button onClick={copyToClipboard} className="copy-btn">Copy</button>
              </div>
            </div>
            <div className="result-item">
              <label>Original URL:</label>
              <input type="text" readOnly value={url} />
            </div>
            <button onClick={()=>{setUrl(''); setShortCode(null); setShortUrl(null)}} className="reset-btn">Shorten Another</button>
          </div>
        )}
      </main>

      <section className="history-section">
        <button className="history-toggle" onClick={() => setShowHistory(!showHistory)}>
          📜 Recent Links ({history.length})
        </button>
        
        {showHistory && (
          <div className="history-panel">
            {history.length === 0 ? (
              <div className="empty-state">No shortened URLs yet</div>
            ) : (
              <div className="history-list">
                {history.map((item) => (
                  <div key={item.code} className="history-item">
                    <div className="item-content">
                      <div className="item-short">
                        <span className="label">Short:</span>
                        <span className="item-code">{`http://localhost:3000/r/${item.code}`}</span>
                      </div>
                      <div className="item-original">
                        <span className="label">Original:</span>
                        <span className="item-url">{item.url}</span>
                      </div>
                      <div className="item-meta">{item.clicks} clicks • {formatDate(item.created)}</div>
                    </div>
                    <button
                      className="delete-btn"
                      onClick={() => deleteFromHistory(item.code)}
                      title="Delete"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      <footer>
        <p>&copy; 2026 MagicURL. Shorten and share YouTube videos instantly.</p>
      </footer>
    </div>
  )
}
