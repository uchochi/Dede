import cron from 'node-cron'
import dotenv from 'dotenv'

dotenv.config({ path: '../.env' })

const API_URL = process.env.API_URL || 'https://dede-api.vercel.app'

const VIBES = ['pidgin', 'english', 'mix'] as const
const CATEGORIES = ['politics', 'humor', 'motivation', 'relationships', 'quotes', 'news'] as const
const ASPECT_RATIOS = ['9:16', '1:1', '16:9'] as const

function generatePostContent(vibe: typeof VIBES[number], category: typeof CATEGORIES[number]) {
  const pidginTemplates = [
    'Babe, make I tell you something about {topic}...',
    'Wetin carry you come here? {topic} no be anybody mata!',
    'Na so we see am o! {topic} don show again...',
    'Abeg make we talk about {topic} small...',
    'Who sabi? {topic} na correct thing!',
  ]
  const englishTemplates = [
    'Let\'s talk about {topic} in this economy...',
    'Normalize {topic} without the drama.',
    'Here\'s a hard truth about {topic}...',
    'We need to have a conversation about {topic}.',
    'In case nobody told you today about {topic}...',
  ]
  const templates = vibe === 'pidgin' ? pidginTemplates : englishTemplates
  const template = templates[Math.floor(Math.random() * templates.length)]
  return template.replace('{topic}', category)
}

function generateImageUrls(): string[] {
  const id = Math.floor(Math.random() * 1000)
  return [`https://picsum.photos/seed/${id}/1080/1920`]
}

function generatePost(index: number) {
  const vibe = VIBES[Math.floor(Math.random() * VIBES.length)]
  const category = CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)]
  const aspectRatio = ASPECT_RATIOS[Math.floor(Math.random() * ASPECT_RATIOS.length)]
  const bodyText = generatePostContent(vibe, category)

  return {
    title: bodyText.slice(0, 80),
    body_text: bodyText,
    html_template: `<div class="post-container"><div class="quote-text">${bodyText}</div></div>`,
    css_styling: `.post-container { display: flex; align-items: center; justify-content: center; height: 100%; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px; } .quote-text { font-family: 'Georgia', serif; font-size: 32px; color: white; text-align: center; line-height: 1.5; }`,
    image_urls: generateImageUrls(),
    vibe,
    category,
    aspect_ratio: aspectRatio,
    screenshot_url: `https://via.placeholder.com/1080x1920.png?text=DEDE+${index}`,
  }
}

async function generateDailyPosts() {
  console.log(`[${new Date().toISOString()}] Starting daily content generation...`)

  const posts = Array.from({ length: 500 }, (_, i) => generatePost(i + 1))

  try {
    const response = await fetch(`${API_URL}/agent/upload-content`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ posts }),
    })

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${await response.text()}`)
    }

    const result = await response.json()
    console.log(`[${new Date().toISOString()}] Content generation complete:`, result)
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Content generation failed:`, error)
  }
}

cron.schedule('0 2 * * *', () => {
  generateDailyPosts()
})

generateDailyPosts()

console.log('OpenClaw integration service running...')
console.log('Scheduled: daily content generation at 2 AM')
