import { useState } from 'react'
import { api } from '../services/api'

export default function CreatePage() {
  const [mode, setMode] = useState<'ai' | 'ad'>('ai')
  const [textPrompt, setTextPrompt] = useState('')
  const [vibe, setVibe] = useState<'pidgin' | 'english' | 'mix'>('pidgin')
  const [category, setCategory] = useState('humor')
  const [aspectRatio, setAspectRatio] = useState<'9:16' | '1:1' | '16:9'>('9:16')
  const [imageOption, setImageOption] = useState<'upload' | 'ai-fetch' | 'brand-logo'>('ai-fetch')
  const [generating, setGenerating] = useState(false)
  const [preview, setPreview] = useState<any>(null)

  const [adLink, setAdLink] = useState('')
  const [adPreviewType, setAdPreviewType] = useState<'og-image' | 'custom'>('og-image')

  async function handleGenerate() {
    if (!textPrompt.trim()) return
    setGenerating(true)
    try {
      const data = await api.content.generate({
        text_prompt: textPrompt,
        vibe,
        category,
        aspect_ratio: aspectRatio,
        image_option: imageOption,
      })
      setPreview(data.post)
    } catch (err: any) {
      alert(err.message || 'Generation failed')
    } finally {
      setGenerating(false)
    }
  }

  async function handleCreateAd() {
    if (!adLink.trim()) return
    setGenerating(true)
    try {
      const data = await api.content.createAd({
        link_url: adLink,
        preview_type: adPreviewType,
        aspect_ratio: aspectRatio,
      })
      setPreview(data.post)
    } catch (err: any) {
      alert(err.message || 'Ad creation failed')
    } finally {
      setGenerating(false)
    }
  }

  async function handlePost() {
    if (!preview) return
    try {
      await api.content.post(preview.id)
      alert('✅ Posted successfully!')
      setPreview(null)
      setTextPrompt('')
      setAdLink('')
    } catch (err: any) {
      alert(err.message || 'Post failed')
    }
  }

  return (
    <div className="create-page">
      <div className="create-header">
        <h1>Create Content</h1>
        <div className="mode-tabs">
          <button className={`tab ${mode === 'ai' ? 'active' : ''}`} onClick={() => setMode('ai')}>
            AI-Assisted
          </button>
          <button className={`tab ${mode === 'ad' ? 'active' : ''}`} onClick={() => setMode('ad')}>
            Ad Creation
          </button>
        </div>
      </div>

      <div className="create-form">
        {mode === 'ai' ? (
          <>
            <div className="form-group">
              <label>Describe your post idea</label>
              <textarea
                value={textPrompt}
                onChange={(e) => setTextPrompt(e.target.value)}
                placeholder="Make a funny post about Nigerian traffic..."
                rows={4}
                maxLength={1000}
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Vibe</label>
                <select value={vibe} onChange={(e) => setVibe(e.target.value as any)}>
                  <option value="pidgin">Pidgin</option>
                  <option value="english">English</option>
                  <option value="mix">Mix</option>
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
              <div className="form-group">
                <label>Aspect Ratio</label>
                <select value={aspectRatio} onChange={(e) => setAspectRatio(e.target.value as any)}>
                  <option value="9:16">9:16 (Story)</option>
                  <option value="1:1">1:1 (Feed)</option>
                  <option value="16:9">16:9 (Landscape)</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label>Image Source</label>
              <div className="radio-group">
                <label><input type="radio" name="imageOption" value="ai-fetch" checked={imageOption === 'ai-fetch'} onChange={() => setImageOption('ai-fetch')} /> AI Fetch Image</label>
                <label><input type="radio" name="imageOption" value="upload" checked={imageOption === 'upload'} onChange={() => setImageOption('upload')} /> Upload Image</label>
                <label><input type="radio" name="imageOption" value="brand-logo" checked={imageOption === 'brand-logo'} onChange={() => setImageOption('brand-logo')} /> Brand Logo</label>
              </div>
            </div>

            <button className="btn-primary" onClick={handleGenerate} disabled={generating || !textPrompt.trim()}>
              {generating ? 'Generating...' : 'Generate Post'}
            </button>
          </>
        ) : (
          <>
            <div className="form-group">
              <label>Link URL</label>
              <input type="url" value={adLink} onChange={(e) => setAdLink(e.target.value)} placeholder="https://example.com/product" />
            </div>

            <div className="form-group">
              <label>Preview Type</label>
              <div className="radio-group">
                <label><input type="radio" name="previewType" value="og-image" checked={adPreviewType === 'og-image'} onChange={() => setAdPreviewType('og-image')} /> Auto OG Image</label>
                <label><input type="radio" name="previewType" value="custom" checked={adPreviewType === 'custom'} onChange={() => setAdPreviewType('custom')} /> Custom Design</label>
              </div>
            </div>

            <div className="form-group">
              <label>Aspect Ratio</label>
              <select value={aspectRatio} onChange={(e) => setAspectRatio(e.target.value as any)}>
                <option value="9:16">9:16 (Story)</option>
                <option value="1:1">1:1 (Feed)</option>
                <option value="16:9">16:9 (Landscape)</option>
              </select>
            </div>

            <button className="btn-primary" onClick={handleCreateAd} disabled={generating || !adLink.trim()}>
              {generating ? 'Creating...' : 'Create Ad'}
            </button>
          </>
        )}
      </div>

      {preview && (
        <div className="preview-section">
          <h2>Preview</h2>
          <div className="preview-card">
            <p>{preview.body_text || preview.title || 'Ad Post'}</p>
            {preview.vibe && <span className="tag vibe">{preview.vibe}</span>}
            {preview.category && <span className="tag category">{preview.category}</span>}
          </div>
          <div className="preview-actions">
            <button className="btn-primary" onClick={handlePost}>Post Now</button>
            <button className="btn-secondary" onClick={() => setPreview(null)}>Discard</button>
          </div>
        </div>
      )}
    </div>
  )
}
