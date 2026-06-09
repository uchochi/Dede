import dotenv from 'dotenv'
dotenv.config({ path: '../.env' })

import TelegramBot from 'node-telegram-bot-api'

const token = process.env.TELEGRAM_BOT_TOKEN || ''
const tmaUrl = process.env.TMA_URL || 'https://dede-tma.vercel.app'
const apiUrl = process.env.API_URL || 'https://dede-api.vercel.app'

const bot = new TelegramBot(token, { polling: true })

bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id

  bot.sendMessage(
    chatId,
    '👋 Welcome to DEDE!\n\nTap the button below to open DEDE and start creating Nigerian vibes!',
    {
      reply_markup: {
        inline_keyboard: [
          [{ text: '🚀 Open DEDE', web_app: { url: `${tmaUrl}?chat_id=${chatId}` } }],
        ],
      },
    }
  )
})

bot.onText(/\/feed/, async (msg) => {
  const chatId = msg.chat.id

  try {
    const response = await fetch(`${apiUrl}/content/feed?limit=3`)
    const data = await response.json() as { posts: any[] }
    const posts = data.posts || []

    if (posts.length === 0) {
      await bot.sendMessage(chatId, 'No posts available right now. Check back later!')
      return
    }

    for (const post of posts) {
      await bot.sendPhoto(chatId, post.screenshot_url || 'https://via.placeholder.com/1080x1920?text=DEDE', {
        caption: `📱 ${post.title || 'DEDE Post'}\n\n${post.vibe?.toUpperCase() || ''}`,
        reply_markup: {
          inline_keyboard: [
            [{ text: '📲 Open in DEDE', web_app: { url: `${tmaUrl}/post/${post.id}` } }],
          ],
        },
      })
    }
  } catch {
    await bot.sendMessage(chatId, '❌ Could not fetch posts. Try again later.')
  }
})

bot.onText(/\/help/, (msg) => {
  const chatId = msg.chat.id
  bot.sendMessage(
    chatId,
    `📚 *DEDE Help*\n\n*Available Commands:*\n/start - Open DEDE app\n/feed - View latest posts\n/create - Create a new post\n/account - Manage your account\n/status - Check your subscription\n\n*Features:*\n✅ 500+ Nigerian posts daily\n✅ AI-powered content creation\n✅ Auto-post to WhatsApp & Telegram\n✅ Track post performance\n\nNeed more help? Open DEDE to access full support.`,
    { parse_mode: 'Markdown' as const }
  )
})

bot.onText(/\/create/, (msg) => {
  const chatId = msg.chat.id
  bot.sendMessage(chatId, 'Open DEDE to create a new post:', {
    reply_markup: {
      inline_keyboard: [
        [{ text: '✏️ Create Post', web_app: { url: `${tmaUrl}/create` } }],
      ],
    },
  })
})

bot.onText(/\/account/, (msg) => {
  const chatId = msg.chat.id
  bot.sendMessage(chatId, 'Manage your account in DEDE:', {
    reply_markup: {
      inline_keyboard: [
        [{ text: '⚙️ Account Settings', web_app: { url: `${tmaUrl}/account` } }],
      ],
    },
  })
})

bot.onText(/\/status/, async (msg) => {
  const chatId = msg.chat.id
  bot.sendMessage(
    chatId,
    'ℹ️ Subscription status is available in the DEDE app.\n\nOpen DEDE to check your plan and trial days remaining.',
    {
      reply_markup: {
        inline_keyboard: [
          [{ text: '📊 View Status', web_app: { url: `${tmaUrl}/account` } }],
        ],
      },
    }
  )
})

bot.on('callback_query', (query) => {
  bot.answerCallbackQuery(query.id, { text: 'Opening DEDE...' })
})

console.log('DEDE bot is running...')
