# DEDE

**DEDE** is a content creation and sharing platform designed for Nigerian audiences. It enables users to discover, create, and automatically share culturally-resonant posts to their WhatsApp and Telegram status updates.

## Architecture

```
dede/
├── dede-api/           # Backend API (Node.js + Express + Supabase)
├── dede-frontend/      # Vite Web Application (React)
├── dede-tma/           # Telegram Mini App (React)
├── bot/               # Telegram Bot (node-telegram-bot-api)
├── openclaw-integration/  # AI Agent Content Generation
├── shared/types/       # Shared TypeScript types
└── DEVELOPMENT_PLAN.md # Full task breakdown
```

## Quick Start

### 1. Prerequisites

- Node.js >= 20
- Supabase account (free tier)
- Telegram Bot token (from @BotFather)
- Cloudinary account (for image hosting)

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

Copy `.env.example` to `.env` and fill in the values:

```bash
cp .env.example .env
```

### 4. Set up Supabase (Final Integration Step)

1. Create a project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** in your Supabase dashboard
3. Open and run the migration file:
   ```
   dede-api/src/migrations/001_initial_schema.sql
   ```
4. Copy your project credentials from **Settings → API**:
   - `Project URL` → `SUPABASE_URL`
   - `anon public` key → `SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY`
5. Update your `.env` with these values
6. The RLS policies in the migration handle row-level security automatically

### 5. Run the API

```bash
npm run dev --workspace=dede-api
```

### 6. Run the frontends

```bash
# Web App
npm run dev --workspace=dede-frontend

# Telegram Mini App
npm run dev --workspace=dede-tma
```

### 7. Run the Telegram Bot

```bash
npm run dev --workspace=bot
```

### 8. Run Tests

```bash
npm test
```

## Deployment

| Service | Platform | Directory |
|---------|----------|-----------|
| API | Railway | `dede-api/` |
| Web App | Vercel | `dede-frontend/` |
| Telegram Mini App | Vercel | `dede-tma/` |
| Telegram Bot | Railway | `bot/` |
| OpenClaw Agent | Railway | `openclaw-integration/` |

## Environment Variables

| Variable | Description |
|----------|-------------|
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_ANON_KEY` | Supabase anonymous API key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key |
| `JWT_SECRET` | Secret for JWT signing (min 32 chars) |
| `TELEGRAM_BOT_TOKEN` | Telegram bot token from BotFather |
| `TELEGRAM_BOT_USERNAME` | Bot username |
| `TMA_URL` | Deployed TMA URL |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |
| `PAYSTACK_SECRET_KEY` | Paystack secret key |
| `PAYSTACK_PUBLIC_KEY` | Paystack public key |

## Tech Stack

- **Backend**: Node.js, Express, Supabase (PostgreSQL)
- **Frontend**: React, Vite, TypeScript
- **Bot**: node-telegram-bot-api
- **AI Agent**: OpenClaw
- **Media**: Puppeteer, Cloudinary
- **Payments**: Paystack
- **Deployment**: Railway, Vercel
