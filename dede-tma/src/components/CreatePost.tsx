import { useState } from 'react'
import { api } from '../services/backend-api'

interface CreatePostProps {
  telegramUser: any
}

export default function CreatePost({ telegramUser }: CreatePostProps) {
  const [textPrompt, setTextPrompt] = useState('')
  const [vibe, setVibe] = useState<'pidgin' | 'english'>('pidgin')
  const [category, setCategory] = useState('humor')
  const [generating, setGenerating] = useState(false)
  const [preview, setPreview] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)

  async function handleGenerate() {
    if (!textPrompt.trim()) return

    setGenerating(true)
    setError(null)
    try {
      const data = await api.content.generate({
        text_prompt: textPrompt,
        vibe,
        category,
        aspect_ratio: '9:16',
        image_option: 'ai-fetch',
      })
      setPreview(data.post)
    } catch (err: any) {
      setError(err.message || 'Generation failed')
    } finally {
      setGenerating(false)
    }
  }

  async function handlePost() {
    if (!preview) return
    try {
      await api.content.post(preview.id)
      const webApp = window.Telegram?.WebApp
      if (webApp) {
        webApp.showAlert('✅ Posted successfully!')
      }
    } catch (err: any) {
      setError(err.message || 'Post failed')
    }
  }

  return (
    <div className="create-post">
      <h2>Create Post</h2>

      <div className="form-group">
        <label>Describe your post idea:</label>
        <textarea
          value={textPrompt}
          onChange={(e) => setTextPrompt(e.target.value)}
          placeholder="Make a funny post about Nigerian traffic..."
          rows={3}
          maxLength={1000}
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Vibe</label>
          <select value={vibe} onChange={(e) => setVibe(e.target.value as any)}>
            <option value="pidgin">Pidgin</option>
            <option value="english">English</option>
          </select>
        </div>

        <div className="form-group">
          <label>Category</label>
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="humor">Humor</option>
            <option value="motivation">Motivation</option>
            <option value="politics">Politics</option>
            <option value="relationships">Relationships</option>
            <option value="quotes">Quotes</option>
            <option value="news">News</option>
          </select>
        </div>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <button
        className="generate-btn"
        onClick={handleGenerate}
        disabled={generating || !textPrompt.trim()}
      >
        {generating ? 'Generating...' : 'Generate'}
      </button>

      {preview && (
        <div className="preview-section">
          <h3>Preview</h3>
          <div className="preview-card">
            <p>{preview.body_text || preview.title}</p>
          </div>
          <button className="post-btn" onClick={handlePost}>
            Post Now
          </button>
        </div>
      )}
    </div>
  )
}
