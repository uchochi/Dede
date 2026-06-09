import { Router, Response } from 'express'
import { z } from 'zod'
import { supabase } from '../db'
import { validate } from '../middleware/validate'
import { authMiddleware, AuthRequest } from '../middleware/auth'
import { generateId } from '../utils/helpers'

const router = Router()

const updateProfileSchema = z.object({
  username: z.string().min(3).max(50).optional(),
  display_name: z.string().max(100).optional(),
})

const connectWhatsAppSchema = z.object({
  phone_number: z.string().regex(/^\+?[1-9]\d{1,14}$/),
  display_name: z.string().optional(),
})

const connectTelegramSchema = z.object({
  chat_id: z.string(),
  username: z.string().optional(),
})

const automationRuleSchema = z.object({
  posting_frequency: z.enum(['daily', 'twice_daily', 'every_3_hours', 'weekly']),
  preferred_time_of_day: z.object({ hour: z.number().min(0).max(23), minute: z.number().min(0).max(59), timezone: z.string() }),
  vibe_preference: z.enum(['pidgin', 'english', 'mix', 'random']),
  category_filters: z.array(z.enum(['politics', 'humor', 'motivation', 'relationships', 'quotes', 'news', 'other'])),
  excluded_categories: z.array(z.enum(['politics', 'humor', 'motivation', 'relationships', 'quotes', 'news', 'other'])).optional(),
  auto_post_platform: z.enum(['whatsapp', 'telegram', 'both']),
  include_trending_only: z.boolean().optional(),
})

router.get('/profile', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { data: user, error } = await supabase.from('users').select(
      'id, username, display_name, email, telegram_username, telegram_first_name, telegram_photo_url, brand_logo_url, subscription_tier, subscription_end_date, trial_end_date, whatsapp_connected, telegram_connected, auto_renewal_enabled, created_at'
    ).eq('id', req.userId!).single()

    if (error || !user) {
      return res.status(404).json({ error: 'User not found' })
    }

    return res.json({ user })
  } catch (error) {
    console.error('Profile error:', error)
    return res.status(500).json({ error: 'Failed to fetch profile' })
  }
})

router.put('/profile', authMiddleware, validate(updateProfileSchema), async (req: AuthRequest, res: Response) => {
  try {
    const { data: user, error } = await supabase.from('users').update(req.body).eq('id', req.userId!).select('id, username, display_name').single()

    if (error) {
      return res.status(500).json({ error: 'Failed to update profile', details: error.message })
    }

    return res.json({ user })
  } catch (error) {
    console.error('Update profile error:', error)
    return res.status(500).json({ error: 'Failed to update profile' })
  }
})

router.post('/upload-logo', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { logo_url } = req.body
    if (!logo_url) {
      return res.status(400).json({ error: 'Logo URL required' })
    }

    const { error } = await supabase.from('users').update({ brand_logo_url: logo_url }).eq('id', req.userId!)
    if (error) {
      return res.status(500).json({ error: 'Failed to upload logo', details: error.message })
    }

    return res.json({ success: true, logo_url })
  } catch (error) {
    console.error('Upload logo error:', error)
    return res.status(500).json({ error: 'Logo upload failed' })
  }
})

router.post('/connect-whatsapp', authMiddleware, validate(connectWhatsAppSchema), async (req: AuthRequest, res: Response) => {
  try {
    const waId = generateId()
    const { error } = await supabase.from('whatsapp_accounts').insert({
      id: waId,
      user_id: req.userId,
      phone_number: req.body.phone_number,
      display_name: req.body.display_name || null,
      connection_method: 'baileys',
      status: 'connected',
    })

    if (error) {
      return res.status(500).json({ error: 'Failed to connect WhatsApp', details: error.message })
    }

    await supabase.from('users').update({ whatsapp_connected: true }).eq('id', req.userId!)

    return res.json({ success: true, account_id: waId })
  } catch (error) {
    console.error('Connect WhatsApp error:', error)
    return res.status(500).json({ error: 'WhatsApp connection failed' })
  }
})

router.post('/connect-telegram', authMiddleware, validate(connectTelegramSchema), async (req: AuthRequest, res: Response) => {
  try {
    const tgId = generateId()
    const { error } = await supabase.from('telegram_accounts').insert({
      id: tgId,
      user_id: req.userId,
      chat_id: req.body.chat_id,
      username: req.body.username || null,
      status: 'connected',
    })

    if (error) {
      return res.status(500).json({ error: 'Failed to connect Telegram', details: error.message })
    }

    await supabase.from('users').update({ telegram_connected: true }).eq('id', req.userId!)

    return res.json({ success: true, account_id: tgId })
  } catch (error) {
    console.error('Connect Telegram error:', error)
    return res.status(500).json({ error: 'Telegram connection failed' })
  }
})

router.get('/performance', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { data: userContents, error } = await supabase
      .from('user_content')
      .select('*, content:content_id(title, screenshot_url, vibe, category)')
      .eq('user_id', req.userId!)
      .eq('interaction_type', 'posted')
      .order('posted_at', { ascending: false })
      .limit(50)

    if (error) {
      return res.status(500).json({ error: 'Failed to fetch performance', details: error.message })
    }

    const totalPosts = userContents?.length || 0
    const totalViews = userContents?.reduce((sum: number, uc: any) => sum + (uc.content?.views || 0), 0) || 0
    const avgEngagement = totalPosts > 0 ? Math.round((totalViews / totalPosts) * 100) / 100 : 0

    return res.json({
      overview: { total_posts_shared: totalPosts, total_views: totalViews, average_engagement_rate: avgEngagement },
      posts: userContents?.map((uc: any) => ({
        id: uc.id,
        content_id: uc.content_id,
        thumbnail_url: uc.content?.screenshot_url,
        posted_date: uc.posted_at,
        platform: uc.posted_to_platform,
        views: uc.content?.views || 0,
        status: 'posted',
      })) || [],
    })
  } catch (error) {
    console.error('Performance error:', error)
    return res.status(500).json({ error: 'Failed to fetch performance data' })
  }
})

router.post('/automation-rules', authMiddleware, validate(automationRuleSchema), async (req: AuthRequest, res: Response) => {
  try {
    const ruleId = generateId()

    const { data: existing } = await supabase.from('automation_rules').select('id').eq('user_id', req.userId!).single()

    if (existing) {
      const { error } = await supabase.from('automation_rules').update({ ...req.body, enabled: true }).eq('id', existing.id).select('*').single()
      if (error) return res.status(500).json({ error: 'Failed to update automation rule' })
      return res.json({ success: true, rule: { ...existing, ...req.body } })
    }

    const { data: rule, error } = await supabase.from('automation_rules').insert({
      id: ruleId,
      user_id: req.userId,
      enabled: true,
      ...req.body,
    }).select('*').single()

    if (error) {
      return res.status(500).json({ error: 'Failed to create automation rule', details: error.message })
    }

    return res.status(201).json({ success: true, rule })
  } catch (error) {
    console.error('Automation rule error:', error)
    return res.status(500).json({ error: 'Failed to create automation rule' })
  }
})

router.get('/automation-rules', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { data: rules, error } = await supabase.from('automation_rules').select('*').eq('user_id', req.userId!)

    if (error) {
      return res.status(500).json({ error: 'Failed to fetch automation rules' })
    }

    return res.json({ rules: rules || [] })
  } catch (error) {
    console.error('Get automation rules error:', error)
    return res.status(500).json({ error: 'Failed to fetch automation rules' })
  }
})

router.delete('/automation-rules/:id', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { error } = await supabase.from('automation_rules').delete().eq('id', req.params.id).eq('user_id', req.userId!)

    if (error) {
      return res.status(500).json({ error: 'Failed to delete automation rule' })
    }

    return res.json({ success: true })
  } catch (error) {
    console.error('Delete automation rule error:', error)
    return res.status(500).json({ error: 'Failed to delete automation rule' })
  }
})

export default router
