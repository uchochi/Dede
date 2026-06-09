import { Vibe, Category, Platform } from './content'

export type PostingFrequency = 'daily' | 'twice_daily' | 'every_3_hours' | 'weekly'

export interface AutomationRule {
  id: string
  user_id: string
  enabled: boolean
  posting_frequency: PostingFrequency
  preferred_time_of_day: {
    hour: number
    minute: number
    timezone: string
  }
  vibe_preference: Vibe | 'random'
  category_filters: Category[]
  excluded_categories: Category[]
  auto_post_platform: Platform
  include_trending_only: boolean
  created_at: string
  updated_at: string
  last_executed_at: string | null
}

export interface CreateAutomationRuleInput {
  posting_frequency: PostingFrequency
  preferred_time_of_day: { hour: number; minute: number; timezone: string }
  vibe_preference: Vibe | 'random'
  category_filters: Category[]
  excluded_categories?: Category[]
  auto_post_platform: Platform
  include_trending_only?: boolean
}
