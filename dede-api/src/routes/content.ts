import { Router, Request, Response } from 'express'
import { z } from 'zod'
import { supabase } from '../db'
import { validate } from '../middleware/validate'
import { authMiddleware, AuthRequest } from '../middleware/auth'
import { generateId, paginate } from '../utils/helpers'

const router = Router()

const feedQuerySchema = z.object({
  vibe: z.enum(['pidgin', 'english', 'mix']).optional(),
  category: z.enum(['politics', 'humor', 'motivation', 'relationships', 'quotes', 'news', 'other']).optional(),
  aspect_ratio: z.enum(['9:16', '1:1', '16:9']).optional(),
  sort: z.enum(['newest', 'popular', 'trending']).optional().default('newest'),
  page: z.coerce.number().min(1).optional().default(1),
  limit: z.coerce.number().min(1).max(100).optional().default(20),
})

const generateSchema = z.object({
  text_prompt: z.string().min(1).max(1000),
  vibe: z.enum(['pidgin', 'english', 'mix']),
  category: z.enum(['politics', 'humor', 'motivation', 'relationships', 'quotes', 'news', 'other']),
  aspect_ratio: z.enum(['9:16', '1:1', '16:9']),
  image_option: z.enum(['upload', 'ai-fetch', 'brand-logo']),
  uploaded_image: z.string().optional(),
})

const createAdSchema = z.object({
  link_url: z.string().url(),
  preview_type: z.enum(['og-image', 'custom']),
  branding_logo_url: z.string().optional(),
  aspect_ratio: z.enum(['9:16', '1:1', '16:9']),
})

router.get('/feed', async (req: Request, res: Response) => {
  try {
    const query = feedQuerySchema.parse(req.query)
    const { offset, limit } = paginate(query.page, query.limit)

    let dbQuery = supabase
      .from('content')
      .select('*', { count: 'exact' })
      .eq('status', 'published')
      .range(offset, offset + limit - 1)

    if (query.vibe) dbQuery = dbQuery.eq('vibe', query.vibe)
    if (query.category) dbQuery = dbQuery.eq('category', query.category)
    if (query.aspect_ratio) dbQuery = dbQuery.eq('aspect_ratio', query.aspect_ratio)

    if (query.sort === 'popular') dbQuery = dbQuery.order('views', { ascending: false })
    else if (query.sort === 'trending') dbQuery = dbQuery.order('created_at', { ascending: false })
    else dbQuery = dbQuery.order('created_at', { ascending: false })

    const { data: posts, count, error } = await dbQuery
    if (error) {
      return res.status(500).json({ error: 'Failed to fetch feed', details: error.message })
    }

    return res.json({
      posts,
      pagination: { page: query.page, limit: query.limit, total: count || 0, total_pages: Math.ceil((count || 0) / query.limit) },
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid query parameters', details: error.errors })
    }
    console.error('Feed error:', error)
    return res.status(500).json({ error: 'Failed to fetch feed' })
  }
})

router.get('/trending', async (_req: Request, res: Response) => {
  try {
    const { data: posts, error } = await supabase
      .from('content')
      .select('*')
      .eq('status', 'published')
      .order('views', { ascending: false })
      .limit(20)

    if (error) {
      return res.status(500).json({ error: 'Failed to fetch trending', details: error.message })
    }

    return res.json({ posts })
  } catch (error) {
    console.error('Trending error:', error)
    return res.status(500).json({ error: 'Failed to fetch trending posts' })
  }
})

router.get('/saved', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { data: savedContent, error } = await supabase
      .from('user_content')
      .select('content_id, content:content_id(*)')
      .eq('user_id', req.userId!)
      .eq('interaction_type', 'saved')

    if (error) {
      return res.status(500).json({ error: 'Failed to fetch saved posts', details: error.message })
    }

    return res.json({ posts: savedContent.map((sc: any) => sc.content) })
  } catch (error) {
    console.error('Saved posts error:', error)
    return res.status(500).json({ error: 'Failed to fetch saved posts' })
  }
})

router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { data: post, error } = await supabase.from('content').select('*').eq('id', req.params.id).single()
    if (error || !post) {
      return res.status(404).json({ error: 'Post not found' })
    }

    return res.json({ post })
  } catch (error) {
    console.error('Get content error:', error)
    return res.status(500).json({ error: 'Failed to fetch post' })
  }
})

router.post('/generate', authMiddleware, validate(generateSchema), async (req: AuthRequest, res: Response) => {
  try {
    const { text_prompt, vibe, category, aspect_ratio, image_option, uploaded_image } = req.body
    const id = generateId()

    const html_template = `<div class="post-container"><div class="quote-text">${text_prompt}</div></div>`
    const css_styling = `.post-container { display: flex; align-items: center; justify-content: center; height: 100%; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px; } .quote-text { font-family: 'Georgia', serif; font-size: 32px; color: white; text-align: center; line-height: 1.5; }`

    const { data: post, error } = await supabase.from('content').insert({
      id,
      title: text_prompt.slice(0, 100),
      body_text: text_prompt,
      html_template,
      css_styling,
      vibe,
      category,
      aspect_ratio,
      created_by_agent: false,
      created_by_user_id: req.userId,
      is_ai_generated: true,
      status: 'draft',
      image_urls: uploaded_image ? [uploaded_image] : [],
    }).select('*').single()

    if (error) {
      return res.status(500).json({ error: 'Failed to generate content', details: error.message })
    }

    return res.status(201).json({ post })
  } catch (error) {
    console.error('Generate error:', error)
    return res.status(500).json({ error: 'Content generation failed' })
  }
})

router.post('/create-ad', authMiddleware, validate(createAdSchema), async (req: AuthRequest, res: Response) => {
  try {
    const { link_url, preview_type, branding_logo_url, aspect_ratio } = req.body
    const id = generateId()

    const { data: post, error } = await supabase.from('content').insert({
      id,
      title: 'Ad Post',
      body_text: link_url,
      is_ad: true,
      is_ai_generated: false,
      aspect_ratio,
      og_image_url: preview_type === 'og-image' ? link_url : undefined,
      status: 'draft',
      created_by_user_id: req.userId,
    }).select('*').single()

    if (error) {
      return res.status(500).json({ error: 'Failed to create ad', details: error.message })
    }

    return res.status(201).json({ post })
  } catch (error) {
    console.error('Create ad error:', error)
    return res.status(500).json({ error: 'Ad creation failed' })
  }
})

router.post('/:id/screenshot', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { data: post } = await supabase.from('content').select('*').eq('id', req.params.id).single()
    if (!post) {
      return res.status(404).json({ error: 'Post not found' })
    }

    await supabase.from('content').update({
      screenshot_url: `https://via.placeholder.com/1080x1920?text=${encodeURIComponent(post.body_text || post.title || 'DEDE')}`,
      screenshot_generated_at: new Date().toISOString(),
    }).eq('id', req.params.id)

    return res.json({ success: true })
  } catch (error) {
    console.error('Screenshot error:', error)
    return res.status(500).json({ error: 'Screenshot generation failed' })
  }
})

router.post('/:id/post', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { data: post } = await supabase.from('content').select('*').eq('id', req.params.id).single()
    if (!post) {
      return res.status(404).json({ error: 'Post not found' })
    }

    const ucId = generateId()
    await supabase.from('user_content').insert({
      id: ucId,
      user_id: req.userId,
      content_id: req.params.id,
      interaction_type: 'posted',
      posted_at: new Date().toISOString(),
      posted_to_platform: 'both',
      screenshot_generated: !!post.screenshot_url,
      screenshot_url: post.screenshot_url,
    })

    await supabase.rpc('increment_content_views', { content_id: req.params.id })

    return res.json({ success: true, user_content_id: ucId })
  } catch (error) {
    console.error('Post error:', error)
    return res.status(500).json({ error: 'Failed to post content' })
  }
})

router.post('/:id/save', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const ucId = generateId()
    const { error } = await supabase.from('user_content').insert({
      id: ucId,
      user_id: req.userId,
      content_id: req.params.id,
      interaction_type: 'saved',
    })

    if (error) {
      return res.status(500).json({ error: 'Failed to save post', details: error.message })
    }

    return res.json({ success: true })
  } catch (error) {
    console.error('Save error:', error)
    return res.status(500).json({ error: 'Failed to save post' })
  }
})

router.post('/:id/download', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const ucId = generateId()
    await supabase.from('user_content').insert({
      id: ucId,
      user_id: req.userId,
      content_id: req.params.id,
      interaction_type: 'downloaded',
    })

    const { data: post } = await supabase.from('content').select('screenshot_url').eq('id', req.params.id).single()
    return res.json({ download_url: post?.screenshot_url || null })
  } catch (error) {
    console.error('Download error:', error)
    return res.status(500).json({ error: 'Failed to download post' })
  }
})

export default router
