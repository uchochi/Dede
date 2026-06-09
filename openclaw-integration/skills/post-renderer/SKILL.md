# Post Renderer Skill

## Input
- Content type (text, meme, quote)
- Text content (pidgin/english)
- Image URLs (optional)
- Aspect ratio (9:16, 1:1, 16:9)
- Brand logo URL (from user account)

## Output
- HTML template
- CSS stylesheet
- JSON metadata (vibe, category, etc.)
- JPEG screenshot (via Puppeteer)

## Template Examples

### Quote Post (HTML)
```html
<div class="post-container">
  <div class="quote-text">{{ content }}</div>
  <div class="watermark">{{ brand_logo }}</div>
</div>
```

### Meme Post (HTML)
```html
<div class="meme-container">
  <img src="{{ image_url }}" class="meme-image"/>
  <div class="caption">{{ text_caption }}</div>
  <div class="watermark">{{ brand_logo }}</div>
</div>
```
