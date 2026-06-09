export type Vibe = 'pidgin' | 'english' | 'mix'
export type Category = 'politics' | 'humor' | 'motivation' | 'relationships' | 'quotes' | 'news' | 'other'
export type AspectRatio = '9:16' | '1:1' | '16:9'
export type ContentStatus = 'draft' | 'published' | 'archived'
export type InteractionType = 'viewed' | 'shared' | 'downloaded' | 'posted' | 'saved'
export type Platform = 'whatsapp' | 'telegram' | 'both'

export interface Content {
  id: string
  title: string | null
  description: string | null
  body_text: string | null
  html_template: string | null
  css_styling: string | null
  image_urls: string[]
  vibe: Vibe
  category: Category
  aspect_ratio: AspectRatio
  created_by_agent: boolean
  created_by_user_id: string | null
  is_ad: boolean
  is_ai_generated: boolean
  og_image_url: string | null
  og_gif_url: string | null
  screenshot_url: string | null
  screenshot_generated_at: string | null
  status: ContentStatus
  views: number
  created_at: string
  published_at: string | null
}

export interface UserContent {
  id: string
  user_id: string
  content_id: string
  interaction_type: InteractionType
  posted_to_platform: Platform | null
  posted_at: string | null
  posted_message_id: string | null
  screenshot_generated: boolean
  screenshot_url: string | null
  created_at: string
  updated_at: string
}

export interface GenerateContentRequest {
  text_prompt: string
  vibe: Vibe
  category: Category
  aspect_ratio: AspectRatio
  image_option: 'upload' | 'ai-fetch' | 'brand-logo'
  uploaded_image?: string
}

export interface CreateAdRequest {
  link_url: string
  preview_type: 'og-image' | 'custom'
  branding_logo_url?: string
  aspect_ratio: AspectRatio
}

export interface ContentFeedQuery {
  vibe?: Vibe
  category?: Category
  aspect_ratio?: AspectRatio
  sort?: 'newest' | 'popular' | 'trending'
  page?: number
  limit?: number
}
