import { useEffect, useState } from 'react'
import { api } from '../services/api'

export default function AnalyticsPage() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => { loadAnalytics() }, [])

  async function loadAnalytics() {
    try {
      const performance = await api.user.performance()
      setData(performance)
    } catch (err) {
      console.error('Failed to load analytics:', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div className="loading-page"><div className="spinner" /></div>

  const overview = data?.overview
  const posts = data?.posts || []

  return (
    <div className="analytics-page">
      <h1>Analytics</h1>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{overview?.total_posts_shared || 0}</div>
          <div className="stat-label">Posts Shared</div>
          <div className="stat-trend">All time: {overview?.total_posts_shared_all_time || 0}</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{overview?.total_views || 0}</div>
          <div className="stat-label">Total Views</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{overview?.average_engagement_rate || 0}%</div>
          <div className="stat-label">Avg Engagement Rate</div>
        </div>
      </div>

      <div className="section">
        <h2>Post Performance</h2>
        {posts.length === 0 ? (
          <div className="empty-state">
            <p>No posts shared yet. Start posting to see performance data!</p>
          </div>
        ) : (
          <div className="performance-table">
            <div className="table-header">
              <span>Post</span>
              <span>Date</span>
              <span>Platform</span>
              <span>Views</span>
              <span>Status</span>
            </div>
            {posts.map((post: any) => (
              <div key={post.id} className="table-row">
                <span className="post-thumb">
                  {post.thumbnail_url ? <img src={post.thumbnail_url} alt="" className="mini-thumb" /> : '📝'}
                  {' '}Post
                </span>
                <span>{post.posted_date ? new Date(post.posted_date).toLocaleDateString() : '-'}</span>
                <span><span className={`platform-badge ${post.platform}`}>{post.platform}</span></span>
                <span className="views-count">{post.views}</span>
                <span><span className="status-badge posted">Posted</span></span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="section">
        <h2>Charts & Trends</h2>
        <div className="chart-placeholder">
          <div className="chart-mock">
            <div className="bar" style={{ height: '60%' }} />
            <div className="bar" style={{ height: '80%' }} />
            <div className="bar" style={{ height: '45%' }} />
            <div className="bar" style={{ height: '90%' }} />
            <div className="bar" style={{ height: '70%' }} />
            <div className="bar" style={{ height: '50%' }} />
            <div className="bar" style={{ height: '85%' }} />
          </div>
          <p>Views per Day (Last 7 Days)</p>
        </div>
      </div>
    </div>
  )
}
