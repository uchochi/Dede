import { useEffect, useState } from 'react'
import { api } from '../services/backend-api'

interface ContentFeedProps {
  telegramUser: any
}

export default function ContentFeed({ telegramUser }: ContentFeedProps) {
  const [posts, setPosts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [vibeFilter, setVibeFilter] = useState<string>('')
  const [categoryFilter, setCategoryFilter] = useState<string>('')

  useEffect(() => {
    loadFeed()
  }, [vibeFilter, categoryFilter])

  async function loadFeed() {
    setLoading(true)
    try {
      const params: Record<string, string> = {}
      if (vibeFilter) params.vibe = vibeFilter
      if (categoryFilter) params.category = categoryFilter

      const data = await api.content.feed(params)
      setPosts(data.posts || [])
    } catch (err) {
      console.error('Failed to load feed:', err)
    } finally {
      setLoading(false)
    }
  }

  async function handlePost(contentId: string) {
    try {
      await api.content.post(contentId)
      const webApp = window.Telegram?.WebApp
      if (webApp) {
        webApp.showAlert('✅ Posted to your status!')
      }
    } catch (err) {
      console.error('Failed to post:', err)
    }
  }

  async function handleSave(contentId: string) {
    try {
      await api.content.save(contentId)
    } catch (err) {
      console.error('Failed to save:', err)
    }
  }

  if (loading) {
    return <div className="feed-loading"><div className="spinner" /><p>Loading posts...</p></div>
  }

  const currentPost = posts[currentIndex]

  return (
    <div className="content-feed">
      <div className="feed-filters">
        <select value={vibeFilter} onChange={(e) => { setVibeFilter(e.target.value); setCurrentIndex(0) }}>
          <option value="">All Vibes</option>
          <option value="pidgin">Pidgin</option>
          <option value="english">English</option>
          <option value="mix">Mix</option>
        </select>
        <select value={categoryFilter} onChange={(e) => { setCategoryFilter(e.target.value); setCurrentIndex(0) }}>
          <option value="">All Categories</option>
          <option value="humor">Humor</option>
          <option value="motivation">Motivation</option>
          <option value="politics">Politics</option>
          <option value="relationships">Relationships</option>
          <option value="quotes">Quotes</option>
          <option value="news">News</option>
        </select>
      </div>

      {posts.length === 0 ? (
        <div className="empty-feed">
          <p>No posts available. Check back later!</p>
        </div>
      ) : currentPost ? (
        <div className="post-card-full">
          <div className="post-preview">
            {currentPost.screenshot_url ? (
              <img src={currentPost.screenshot_url} alt={currentPost.title || 'Post'} />
            ) : (
              <div className="post-placeholder">
                <p>{currentPost.body_text || currentPost.title}</p>
              </div>
            )}
          </div>
          <div className="post-meta">
            <span className="vibe-badge">{currentPost.vibe}</span>
            <span className="category-badge">{currentPost.category}</span>
          </div>
          <div className="post-actions">
            <button onClick={() => handlePost(currentPost.id)} className="action-btn primary">
              Post Now
            </button>
            <button onClick={() => handleSave(currentPost.id)} className="action-btn secondary">
              Save
            </button>
          </div>
          <div className="nav-dots">
            {posts.map((_, i) => (
              <button
                key={i}
                className={`dot ${i === currentIndex ? 'active' : ''}`}
                onClick={() => setCurrentIndex(i)}
              />
            ))}
          </div>
          {posts.length > 1 && (
            <div className="swipe-nav">
              <button disabled={currentIndex === 0} onClick={() => setCurrentIndex(currentIndex - 1)}>←</button>
              <span>{currentIndex + 1} / {posts.length}</span>
              <button disabled={currentIndex === posts.length - 1} onClick={() => setCurrentIndex(currentIndex + 1)}>→</button>
            </div>
          )}
        </div>
      ) : null}
    </div>
  )
}
