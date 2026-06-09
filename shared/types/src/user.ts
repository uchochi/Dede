export type AuthMethod = 'email' | 'telegram' | 'google' | 'apple'

export type SubscriptionTier = 'trial' | 'monthly' | '2month' | '3month' | '6month' | 'yearly'

export interface User {
  id: string
  email: string | null
  password_hash: string | null
  telegram_id: number | null
  telegram_username: string | null
  telegram_first_name: string | null
  telegram_photo_url: string | null
  username: string | null
  display_name: string | null
  brand_logo_url: string | null
  brand_logo_public_id: string | null
  subscription_tier: SubscriptionTier
  subscription_start_date: string | null
  subscription_end_date: string | null
  auto_renewal_enabled: boolean
  trial_used: boolean
  trial_start_date: string | null
  trial_end_date: string | null
  whatsapp_connected: boolean
  telegram_connected: boolean
  auth_method: AuthMethod
  paystack_customer_id: string | null
  last_payment_reference: string | null
  created_at: string
  updated_at: string
}

export interface CreateUserInput {
  email?: string
  password_hash?: string
  telegram_id?: number
  telegram_username?: string
  telegram_first_name?: string
  telegram_photo_url?: string
  username?: string
  auth_method: AuthMethod
}

export interface AuthResponse {
  token: string
  user: {
    id: string
    telegram_username: string | null
    subscription_tier: SubscriptionTier
    trial_end_date: string | null
  }
}

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  email: string
  password: string
  username: string
}
