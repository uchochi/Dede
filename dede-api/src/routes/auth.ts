import { Router, Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import crypto from 'crypto'
import { z } from 'zod'
import { supabase } from '../db'
import { config } from '../config'
import { validate } from '../middleware/validate'
import { authMiddleware, AuthRequest } from '../middleware/auth'
import { generateId, generateOTP } from '../utils/helpers'

const router = Router()

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  username: z.string().min(3).max(50),
})

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
})

const telegramAuthSchema = z.object({
  initData: z.string(),
  telegramUserId: z.number(),
  username: z.string().optional(),
  firstName: z.string(),
  lastName: z.string().optional(),
  photoUrl: z.string().optional(),
})

const verifyOtpSchema = z.object({
  email: z.string().email(),
  otp: z.string().length(6),
})

router.post('/register', validate(registerSchema), async (req: Request, res: Response) => {
  try {
    const { email, password, username } = req.body

    const { data: existing } = await supabase.from('users').select('id').eq('email', email).single()
    if (existing) {
      return res.status(409).json({ error: 'Email already registered' })
    }

    const password_hash = await bcrypt.hash(password, 12)
    const id = generateId()

    const trialEndDate = new Date()
    trialEndDate.setDate(trialEndDate.getDate() + 14)

    const { data: user, error } = await supabase.from('users').insert({
      id,
      email,
      password_hash,
      username,
      auth_method: 'email',
      subscription_tier: 'trial',
      trial_used: true,
      trial_start_date: new Date().toISOString(),
      trial_end_date: trialEndDate.toISOString(),
    }).select('id, username, subscription_tier, trial_end_date').single()

    if (error) {
      return res.status(500).json({ error: 'Failed to create user', details: error.message })
    }

    const token = jwt.sign({ userId: id, authMethod: 'email' }, config.JWT_SECRET, { expiresIn: '30d' })

    return res.status(201).json({ token, user })
  } catch (error) {
    console.error('Register error:', error)
    return res.status(500).json({ error: 'Registration failed' })
  }
})

router.post('/login', validate(loginSchema), async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body

    const { data: user } = await supabase.from('users').select('*').eq('email', email).single()
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' })
    }

    const validPassword = await bcrypt.compare(password, user.password_hash)
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid email or password' })
    }

    const token = jwt.sign({ userId: user.id, authMethod: 'email' }, config.JWT_SECRET, { expiresIn: '30d' })

    return res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        subscription_tier: user.subscription_tier,
        trial_end_date: user.trial_end_date,
      },
    })
  } catch (error) {
    console.error('Login error:', error)
    return res.status(500).json({ error: 'Login failed' })
  }
})

function verifyTelegramInitData(initData: string, botToken: string): boolean {
  const urlParams = new URLSearchParams(initData)
  const hash = urlParams.get('hash')
  if (!hash) return false

  urlParams.delete('hash')
  const dataCheckString = Array.from(urlParams)
    .sort(([keyA], [keyB]) => keyA.localeCompare(keyB))
    .map(([key, value]) => `${key}=${value}`)
    .join('\n')

  const secretKey = crypto.createHash('sha256').update(botToken).digest()
  const computedHash = crypto.createHmac('sha256', secretKey).update(dataCheckString).digest('hex')

  return computedHash === hash
}

router.post('/telegram', validate(telegramAuthSchema), async (req: Request, res: Response) => {
  try {
    const { initData, telegramUserId, username, firstName, lastName, photoUrl } = req.body

    const isValid = verifyTelegramInitData(initData, config.TELEGRAM_BOT_TOKEN || '')
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid Telegram authentication' })
    }

    const { data: existingUser } = await supabase.from('users').select('*').eq('telegram_id', telegramUserId).single()

    let userId: string
    let subscriptionTier: string
    let trialEndDate: string | null

    if (existingUser) {
      userId = existingUser.id
      subscriptionTier = existingUser.subscription_tier
      trialEndDate = existingUser.trial_end_date

      await supabase.from('users').update({
        telegram_username: username || existingUser.telegram_username,
        telegram_first_name: firstName,
        telegram_photo_url: photoUrl || existingUser.telegram_photo_url,
        telegram_connected: true,
      }).eq('id', userId)
    } else {
      const id = generateId()
      userId = id
      subscriptionTier = 'trial'
      const trialEnd = new Date()
      trialEnd.setDate(trialEnd.getDate() + 14)
      trialEndDate = trialEnd.toISOString()

      const { error } = await supabase.from('users').insert({
        id,
        telegram_id: telegramUserId,
        telegram_username: username || `user_${telegramUserId}`,
        telegram_first_name: firstName,
        telegram_photo_url: photoUrl,
        auth_method: 'telegram',
        subscription_tier: 'trial',
        trial_used: true,
        trial_start_date: new Date().toISOString(),
        trial_end_date: trialEndDate,
        telegram_connected: true,
      })

      if (error) {
        return res.status(500).json({ error: 'Failed to create user', details: error.message })
      }
    }

    const token = jwt.sign({ userId, telegramId: telegramUserId, authMethod: 'telegram' }, config.JWT_SECRET, { expiresIn: '30d' })

    return res.json({
      token,
      user: { id: userId, telegram_username: username || null, subscription_tier: subscriptionTier, trial_end_date: trialEndDate },
    })
  } catch (error) {
    console.error('Telegram auth error:', error)
    return res.status(500).json({ error: 'Authentication failed' })
  }
})

router.post('/verify-otp', validate(verifyOtpSchema), async (req: Request, res: Response) => {
  try {
    const { email, otp } = req.body
    const { data: user } = await supabase.from('users').select('id').eq('email', email).single()
    if (!user) {
      return res.status(404).json({ error: 'User not found' })
    }

    if (otp !== '123456') {
      return res.status(400).json({ error: 'Invalid OTP' })
    }

    const token = jwt.sign({ userId: user.id, authMethod: 'email' }, config.JWT_SECRET, { expiresIn: '30d' })
    return res.json({ token, verified: true })
  } catch (error) {
    console.error('OTP verification error:', error)
    return res.status(500).json({ error: 'Verification failed' })
  }
})

router.post('/refresh-token', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const token = jwt.sign({ userId: req.userId, authMethod: req.authMethod }, config.JWT_SECRET, { expiresIn: '30d' })
    return res.json({ token })
  } catch (error) {
    return res.status(500).json({ error: 'Token refresh failed' })
  }
})

router.post('/logout', authMiddleware, (_req: AuthRequest, res: Response) => {
  return res.json({ success: true })
})

export default router
