export type Plan = 'monthly' | '2month' | '3month' | '6month' | 'yearly'
export type PaymentStatus = 'pending' | 'successful' | 'failed' | 'cancelled' | 'refunded'
export type PaymentMethod = 'paystack_transfer' | 'paystack_card' | 'dedicated_account'

export interface SubscriptionPlan {
  id: Plan
  name: string
  amount_in_naira: number
  duration_months: number
  features: string[]
}

export interface Subscription {
  id: string
  user_id: string
  plan: Plan
  amount_in_naira: number
  duration_months: number
  paystack_reference: string | null
  paystack_customer_id: string | null
  status: PaymentStatus
  started_at: string | null
  expires_at: string | null
  auto_renewal_enabled: boolean
  created_at: string
  cancelled_at: string | null
}

export interface PaymentTransaction {
  id: string
  user_id: string
  subscription_id: string
  amount_in_naira: number
  currency: string
  payment_method: PaymentMethod
  paystack_reference: string | null
  paystack_authorization: string | null
  dedicated_account_number: string | null
  status: PaymentStatus
  initiated_at: string | null
  completed_at: string | null
  created_at: string
}

export interface SubscribeRequest {
  plan: Plan
}

export interface PaystackWebhookEvent {
  event: 'charge.success' | 'charge.failed' | 'transfer.success' | 'transfer.failed'
  data: {
    reference: string
    status: string
    amount: number
    customer: {
      id: number
      email: string
    }
    authorization: {
      authorization_code: string
      card_type: string
      last4: string
    }
  }
}

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  { id: 'monthly', name: 'Monthly', amount_in_naira: 10000, duration_months: 1, features: ['500+ daily posts', 'AI-assisted creation', 'WhatsApp posting', 'Telegram posting', 'Performance analytics'] },
  { id: '2month', name: '2 Months', amount_in_naira: 18000, duration_months: 2, features: ['All Monthly features', 'Save 10%', 'Priority support'] },
  { id: '3month', name: '3 Months', amount_in_naira: 25000, duration_months: 3, features: ['All 2 Months features', 'Save 17%', 'Auto-publish'] },
  { id: '6month', name: '6 Months', amount_in_naira: 45000, duration_months: 6, features: ['All 3 Months features', 'Save 25%', 'Brand watermark'] },
  { id: 'yearly', name: 'Yearly', amount_in_naira: 80000, duration_months: 12, features: ['All 6 Months features', 'Save 33%', 'Early access to new features'] },
]
