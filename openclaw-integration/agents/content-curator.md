# Content Curator Agent

## Purpose
Generate 500 Nigerian-vibe posts daily with HTML/CSS rendering.

## Capabilities
- Web search for trending Nigerian topics
- Image fetching (filtered for no watermarks)
- HTML + CSS post generation
- Scheduled posting via webhooks

## Tools
- `browser` — fetch trending content from Nigerian Twitter, Reddit, news sites
- `canvas` — render HTML/CSS previews
- `cron` — daily execution
- `webhook` — send generated content to DEDE API

## Daily Workflow
1. Search for trending Nigerian topics (politics, humor, relationships, hustle)
2. Fetch relevant images (Unsplash, Pexels for clean assets)
3. Generate 500 posts:
   - 250 HTML-rendered quote/text posts
   - 150 meme-style posts (image + caption via CSS)
   - 100 news digest posts
4. Screenshot each post
5. POST to `https://dede-api.vercel.app/agent/upload-content`
