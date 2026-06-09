import { useEffect, useState } from 'react'
import { api } from '../services/backend-api'

interface PerformanceStatsProps {
  telegramUser: any
}

export default function PerformanceStats({ telegramUser }: PerformanceStatsProps) {
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadStats()
  }, [])

  async function loadStats() {
    try {
      const data = await api.user.performance()
      setStats(data)
    } catch (err) {
      console.error('Failed to load stats:', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="loading-screen"><div className="spinner" /><p>Loading stats...</p></div>
  }

  const overview = stats?.overview

  return (
    <div className="performance-stats">
      <h2>Performance</h2>

      <div className="stats-overview">
        <div className="stat-card">
          <span className="stat-value">{overview?.total_posts_shared || 0}</span>
          <span className="stat-label">Posts Shared</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{overview?.total_views || 0}</span>
          <span className="stat-label">Total Views</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{overview?.average_engagement_rate || 0}%</span>
          <span className="stat-label">Engagement</span>
        </div>
      </div>

      <div className="recent-posts">
        <h3>Recent Posts</h3>
        {stats?.posts?.slice(0, 3).map((post: any) => (
          <div key={post.id} className="post-stat-row">
            <span className="post-title">{post.thumbnail_url ? '📱' : '📝'} Post</span>
            <span className="post-views">{post.views} views</span>
            <span className="post-platform">{post.platform}</span>
          </div>
        ))}
        {(!stats?.posts || stats.posts.length === 0) && (
          <p className="no-data">No posts yet. Start posting to see performance!</p>
        )}
      </div>

      <a
        href="https://dede-frontend.vercel.app"
        target="_blank"
        rel="noopener noreferrer"
        className="full-analytics-link"
      >
        View Full Analytics →
      </a>
    </div>
  )
}
