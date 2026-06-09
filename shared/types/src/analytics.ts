import { Platform, Vibe, Category } from './content'

export type EventType = 'view' | 'share' | 'save' | 'click' | 'reaction'

export interface PerformanceEvent {
  id: string
  user_content_id: string
  event_type: EventType
  platform: Platform | 'website'
  source_user_id: string | null
  metadata: Record<string, unknown>
  created_at: string
}

export interface OverviewStats {
  total_posts_shared: number
  total_posts_shared_all_time: number
  total_views: number
  average_engagement_rate: number
}

export interface PostPerformance {
  id: string
  content_id: string
  thumbnail_url: string | null
  posted_date: string
  platform: Platform
  views: number
  shares: number
  saves: number
  status: string
}

export interface PostDetailAnalytics {
  post: {
    screenshot_url: string | null
    posted_at: string
    title: string | null
  }
  views_over_time: { date: string; count: number }[]
  engagement_breakdown: {
    views: number
    shares: number
    saves: number
    reactions: number
  }
  platform_performance: {
    whatsapp: number
    telegram: number
  }
}

export interface TrendData {
  views_per_day: { date: string; count: number }[]
  top_categories: { category: Category; count: number }[]
  vibe_performance: { vibe: Vibe; views: number }[]
  best_posting_times: { hour: number; day: string; engagement: number }[]
}
