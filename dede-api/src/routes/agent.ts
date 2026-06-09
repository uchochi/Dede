import { Router, Request, Response } from 'express'
import { z } from 'zod'
import { supabase } from '../db'
import { validate } from '../middleware/validate'
import { generateId } from '../utils/helpers'

const router = Router()

const uploadContentSchema = z.object({
  posts: z.array(z.object({
    title: z.string().max(255),
    description: z.string().optional(),
    body_text: z.string().optional(),
    html_template: z.string(),
    css_styling: z.string(),
    image_urls: z.array(z.string()).optional(),
    vibe: z.enum(['pidgin', 'english', 'mix']),
    category: z.enum(['politics', 'humor', 'motivation', 'relationships', 'quotes', 'news', 'other']),
    aspect_ratio: z.enum(['9:16', '1:1', '16:9']),
    screenshot_url: z.string().optional(),
  })),
})

const generateSchema = z.object({
  text_prompt: z.string().min(1).max(1000),
  vibe: z.enum(['pidgin', 'english', 'mix']),
  category: z.enum(['politics', 'humor', 'motivation', 'relationships', 'quotes', 'news', 'other']),
  aspect_ratio: z.enum(['9:16', '1:1', '16:9']),
})

router.post('/upload-content', validate(uploadContentSchema), async (req: Request, res: Response) => {
  try {
    const { posts } = req.body
    const insertedPosts = []

    for (const post of posts) {
      const id = generateId()
      const { data, error } = await supabase.from('content').insert({
        id,
        ...post,
        image_urls: post.image_urls || [],
        created_by_agent: true,
        status: 'published',
        published_at: new Date().toISOString(),
      }).select('id, title, vibe, category').single()

      if (error) {
        console.error('Failed to insert post:', error)
        continue
      }
      insertedPosts.push(data)
    }

    return res.status(201).json({
      success: true,
      inserted: insertedPosts.length,
      failed: posts.length - insertedPosts.length,
      posts: insertedPosts,
    })
  } catch (error) {
    console.error('Upload content error:', error)
    return res.status(500).json({ error: 'Failed to upload content' })
  }
})

router.post('/generate', validate(generateSchema), async (req: Request, res: Response) => {
  try {
    const { text_prompt, vibe, category, aspect_ratio } = req.body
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
      created_by_agent: true,
      is_ai_generated: true,
      status: 'published',
      published_at: new Date().toISOString(),
    }).select('*').single()

    if (error) {
      return res.status(500).json({ error: 'Failed to generate content', details: error.message })
    }

    return res.status(201).json({ post })
  } catch (error) {
    console.error('Agent generate error:', error)
    return res.status(500).json({ error: 'AI generation failed' })
  }
})

export default router
