import { Router, Request, Response } from 'express'
import { z } from 'zod'
import { supabase } from '../db'
import { config } from '../config'
import { validate } from '../middleware/validate'
import { authMiddleware, AuthRequest } from '../middleware/auth'
import { generateId } from '../utils/helpers'
import { SUBSCRIPTION_PLANS } from '@dede/types'

const router = Router()

const subscribeSchema = z.object({
  plan: z.enum(['monthly', '2month', '3month', '6month', 'yearly']),
})

router.get('/plans', (_req: Request, res: Response) => {
  return res.json({ plans: SUBSCRIPTION_PLANS })
})

router.post('/subscribe', authMiddleware, validate(subscribeSchema), async (req: AuthRequest, res: Response) => {
  try {
    const { plan } = req.body
    const planConfig = SUBSCRIPTION_PLANS.find((p) => p.id === plan)
    if (!planConfig) {
      return res.status(400).json({ error: 'Invalid plan' })
    }

    const subId = generateId()
    const txId = generateId()

    const { data: subscription, error: subError } = await supabase.from('subscriptions').insert({
      id: subId,
      user_id: req.userId,
      plan,
      amount_in_naira: planConfig.amount_in_naira,
      duration_months: planConfig.duration_months,
      status: 'pending',
    }).select('*').single()

    if (subError) {
      return res.status(500).json({ error: 'Failed to create subscription', details: subError.message })
    }

    const { error: txError } = await supabase.from('payment_transactions').insert({
      id: txId,
      user_id: req.userId,
      subscription_id: subId,
      amount_in_naira: planConfig.amount_in_naira,
      currency: 'NGN',
      payment_method: 'paystack_card',
      status: 'pending',
      initiated_at: new Date().toISOString(),
    })

    if (txError) {
      return res.status(500).json({ error: 'Failed to create transaction', details: txError.message })
    }

    return res.status(201).json({
      subscription,
      transaction: { id: txId, amount: planConfig.amount_in_naira },
      paystack_public_key: config.PAYSTACK_PUBLIC_KEY,
    })
  } catch (error) {
    console.error('Subscribe error:', error)
    return res.status(500).json({ error: 'Subscription failed' })
  }
})

router.post('/paystack-webhook', async (req: Request, res: Response) => {
  try {
    const event = req.body

    if (event.event === 'charge.success') {
      const reference = event.data.reference

      const { data: transaction } = await supabase.from('payment_transactions').select('*').eq('paystack_reference', reference).single()
      if (!transaction) {
        return res.status(404).json({ error: 'Transaction not found' })
      }

      await supabase.from('payment_transactions').update({
        status: 'successful',
        completed_at: new Date().toISOString(),
      }).eq('id', transaction.id)

      const subscriptionStart = new Date()
      const subscriptionEnd = new Date()
      subscriptionEnd.setMonth(subscriptionEnd.getMonth() + (transaction.duration_months || 1))

      await supabase.from('subscriptions').update({
        status: 'successful',
        started_at: subscriptionStart.toISOString(),
        expires_at: subscriptionEnd.toISOString(),
      }).eq('id', transaction.subscription_id)

      await supabase.from('users').update({
        subscription_tier: transaction.plan,
        subscription_start_date: subscriptionStart.toISOString(),
        subscription_end_date: subscriptionEnd.toISOString(),
      }).eq('id', transaction.user_id)
    }

    return res.json({ success: true })
  } catch (error) {
    console.error('Webhook error:', error)
    return res.status(500).json({ error: 'Webhook processing failed' })
  }
})

export default router
