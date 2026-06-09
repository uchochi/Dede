import { useEffect, useState } from 'react'
import { api } from '../services/api'

export default function FeedPage() {
  const [posts, setPosts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [filters, setFilters] = useState<Record<string, string>>({})
  const [previewPost, setPreviewPost] = useState<any>(null)
  const [showPreview, setShowPreview] = useState(false)

  useEffect(() => {
    loadFeed()
  }, [page, filters])

  async function loadFeed() {
    setLoading(true)
    try {
      const params: Record<string, string> = { page: String(page), limit: '20', ...filters }
      const data = await api.content.feed(params)
      setPosts(data.posts || [])
      setTotalPages(data.pagination?.total_pages || 1)
    } catch (err) {
      console.error('Failed to load feed:', err)
    } finally {
      setLoading(false)
    }
  }

  async function handlePost(contentId: string) {
    try {
      await api.content.post(contentId)
      alert('✅ Posted to WhatsApp & Telegram!')
    } catch (err: any) {
      alert(err.message || 'Failed to post')
    }
  }

  async function handleSave(contentId: string) {
    try {
      await api.content.save(contentId)
      alert('✅ Saved for later')
    } catch (err: any) {
      alert(err.message || 'Failed to save')
    }
  }

  async function handleDownload(contentId: string) {
    try {
      const data = await api.content.download(contentId)
      if (data.download_url) {
        window.open(data.download_url, '_blank')
      }
    } catch (err: any) {
      alert(err.message || 'Failed to download')
    }
  }

  return (
    <div className="feed-page">
      <div className="feed-header">
        <h1>Content Feed</h1>
        <div className="feed-filters">
          <select onChange={(e) => { setFilters(f => ({ ...f, vibe: e.target.value })); setPage(1) }}>
            <option value="">All Vibes</option>
            <option value="pidgin">Pidgin</option>
            <option value="english">English</option>
            <option value="mix">Mix</option>
          </select>
          <select onChange={(e) => { setFilters(f => ({ ...f, category: e.target.value })); setPage(1) }}>
            <option value="">All Categories</option>
            <option value="humor">Humor</option>
            <option value="motivation">Motivation</option>
            <option value="politics">Politics</option>
            <option value="relationships">Relationships</option>
            <option value="quotes">Quotes</option>
            <option value="news">News</option>
          </select>
          <select onChange={(e) => { setFilters(f => ({ ...f, sort: e.target.value })); setPage(1) }}>
            <option value="newest">Newest</option>
            <option value="popular">Popular</option>
            <option value="trending">Trending</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="loading-grid">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="post-card skeleton" />
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="empty-state">
          <p>No posts found. Try different filters or check back later.</p>
        </div>
      ) : (
        <>
          <div className="posts-grid">
            {posts.map((post) => (
              <div key={post.id} className="post-card">
                <div className="post-thumbnail" onClick={() => { setPreviewPost(post); setShowPreview(true) }}>
                  {post.screenshot_url ? (
                    <img src={post.screenshot_url} alt={post.title || 'Post'} />
                  ) : (
                    <div className="post-thumbnail-placeholder">
                      <p>{post.body_text?.slice(0, 80) || post.title}</p>
                    </div>
                  )}
                </div>
                <div className="post-card-body">
                  <div className="post-tags">
                    <span className="tag vibe">{post.vibe}</span>
                    <span className="tag category">{post.category}</span>
                  </div>
                  <p className="post-snippet">{post.body_text?.slice(0, 100) || post.title}</p>
                  <div className="post-actions">
                    <button className="btn-sm primary" onClick={() => handlePost(post.id)}>Post Now</button>
                    <button className="btn-sm secondary" onClick={() => handleSave(post.id)}>Save</button>
                    <button className="btn-sm outline" onClick={() => handleDownload(post.id)}>Download</button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="pagination">
              <button disabled={page === 1} onClick={() => setPage(page - 1)}>← Previous</button>
              <span>Page {page} of {totalPages}</span>
              <button disabled={page === totalPages} onClick={() => setPage(page + 1)}>Next →</button>
            </div>
          )}
        </>
      )}

      {showPreview && previewPost && (
        <div className="modal-overlay" onClick={() => setShowPreview(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowPreview(false)}>✕</button>
            <div className="preview-full">
              {previewPost.screenshot_url ? (
                <img src={previewPost.screenshot_url} alt="" />
              ) : (
                <div className="preview-text">{previewPost.body_text || previewPost.title}</div>
              )}
            </div>
            <div className="preview-info">
              <h3>{previewPost.title || 'Untitled'}</h3>
              <div className="preview-meta">
                <span className="tag vibe">{previewPost.vibe}</span>
                <span className="tag category">{previewPost.category}</span>
                <span className="tag aspect">{previewPost.aspect_ratio}</span>
              </div>
              <p>{previewPost.body_text}</p>
              <div className="preview-actions">
                <button className="btn-primary" onClick={() => { handlePost(previewPost.id); setShowPreview(false) }}>Post Now</button>
                <button className="btn-secondary" onClick={() => { handleSave(previewPost.id); setShowPreview(false) }}>Save</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
