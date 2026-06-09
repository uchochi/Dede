# DEDE Development Plan

## Phase 0: Project Foundation & Infrastructure

- [ ] **0.1** Initialize monorepo structure (`dede-frontend/`, `dede-tma/`, `dede-api/`, `openclaw-integration/`)
- [ ] **0.2** Set up PostgreSQL database (Railway) and run initial schema migrations
- [ ] **0.3** Configure environment variables across all services (`.env` files, secrets)
- [ ] **0.4** Set up CI/CD pipelines (Vercel for frontends, Railway for backend)
- [ ] **0.5** Create shared TypeScript types package (`@dede/types`) for API contracts

## Phase 1: Backend Core API (Node.js + Express)

- [ ] **1.1** Scaffold Express server with middleware (CORS, helmet, rate-limiting, error handling)
- [ ] **1.2** Implement database connection pool and query helpers (PostgreSQL + `node-postgres`)
- [ ] **1.3** Create `users` migration and model (UUID, email, password_hash, telegram fields, subscription)
- [ ] **1.4** Create `content` migration and model (HTML/CSS, vibe, category, aspect_ratio, screenshot_url)
- [ ] **1.5** Create `user_content` migration and model (interactions, posting tracking)
- [ ] **1.6** Create `subscriptions` and `payment_transactions` migrations and models
- [ ] **1.7** Create `whatsapp_accounts` and `telegram_accounts` migrations and models
- [ ] **1.8** Create `automation_rules` migration and model
- [ ] **1.9** Create `performance_events` migration and model

### Auth Endpoints

- [ ] **1.10** `POST /auth/register` — Email/password registration with hashing (bcrypt)
- [ ] **1.11** `POST /auth/login` — Email/password login with JWT issuance
- [ ] **1.12** `POST /auth/telegram` — Telegram init data verification + JWT
- [ ] **1.13** `POST /auth/verify-otp` — Two-factor OTP verification
- [ ] **1.14** `POST /auth/refresh-token` — JWT refresh endpoint
- [ ] **1.15** `POST /auth/logout` — Session invalidation

### Content Endpoints

- [ ] **1.16** `GET /content/feed` — Paginated feed with filters (vibe, category, aspect_ratio, sort)
- [ ] **1.17** `GET /content/:id` — Single post details
- [ ] **1.18** `GET /content/trending` — Trending posts by views/shares
- [ ] **1.19** `GET /content/saved` — User's saved posts
- [ ] **1.20** `POST /content/generate` — AI-assisted creation (calls OpenClaw)
- [ ] **1.21** `POST /content/create-ad` — Ad/promotional post creation
- [ ] **1.22** `POST /content/:id/screenshot` — Generate/regenerate screenshot with user's watermark
- [ ] **1.23** `POST /content/:id/post` — Post to WhatsApp/Telegram
- [ ] **1.24** `POST /content/:id/download` — Download JPEG
- [ ] **1.25** `POST /content/:id/save` — Save for later

### User & Account Endpoints

- [ ] **1.26** `GET /user/profile` — Fetch profile
- [ ] **1.27** `PUT /user/profile` — Update profile
- [ ] **1.28** `POST /user/upload-logo` — Brand logo upload (Cloudinary)
- [ ] **1.29** `POST /user/connect-whatsapp` — WhatsApp connection
- [ ] **1.30** `POST /user/connect-telegram` — Telegram connection
- [ ] **1.31** `GET /user/performance` — Performance analytics

### Automation Endpoints

- [ ] **1.32** `POST /user/automation-rules` — Create/update auto-publish rules
- [ ] **1.33** `GET /user/automation-rules` — Fetch automation rules
- [ ] **1.34** `DELETE /user/automation-rules/:id` — Remove automation rule

### Billing Endpoints

- [ ] **1.35** `GET /billing/plans` — Subscription plan listing
- [ ] **1.36** `POST /billing/subscribe` — Initiate Paystack payment
- [ ] **1.37** `POST /billing/paystack-webhook` — Paystack webhook handler

### Agent Endpoints

- [ ] **1.38** `POST /agent/upload-content` — OpenClaw bulk content ingestion
- [ ] **1.39** `POST /agent/generate` — On-demand AI generation trigger

## Phase 2: Screenshot & Media Service

- [ ] **2.1** Set up Puppeteer service for HTML→JPEG conversion
- [ ] **2.2** Implement `generateScreenshot(html, css, aspectRatio)` helper
- [ ] **2.3** Integrate Cloudinary for screenshot/image hosting
- [ ] **2.4** Implement watermark overlay for brand logos
- [ ] **2.5** Add screenshot caching logic (regenerate only when content changes)
- [ ] **2.6** Handle all three aspect ratios (9:16, 1:1, 16:9)

## Phase 3: WhatsApp & Telegram Messaging

- [ ] **3.1** Set up Baileys (WhatsApp Web automation) for sending status updates
- [ ] **3.2** Implement `postToWhatsApp(phone, imagePath, authToken)` service
- [ ] **3.3** Implement `postToTelegram(chatId, imagePath, botToken)` service
- [ ] **3.4** Handle WhatsApp session persistence (encrypted session data)
- [ ] **3.5** Implement WhatsApp webhook receiver for status callbacks
- [ ] **3.6** Track posted message IDs for performance analytics
- [ ] **3.7** Handle error/retry logic for messaging failures

## Phase 4: Telegram Bot + Mini App (TMA)

### Bot Setup

- [ ] **4.1** Create Telegram bot via BotFather (token, commands, menu button)
- [ ] **4.2** Implement `/start` — Welcome message + "Open DEDE" web app button
- [ ] **4.3** Implement `/feed` — Latest 3 posts as photos with inline buttons
- [ ] **4.4** Implement `/help` — Command list and feature overview
- [ ] **4.5** Implement `/create` — Deep link to TMA creation screen
- [ ] **4.6** Implement `/account` — Deep link to TMA account settings
- [ ] **4.7** Implement `/status` — Subscription/trial info display

### TMA Frontend

- [ ] **4.8** Scaffold Vite + React/TypeScript project (`dede-tma/`)
- [ ] **4.9** Implement `useTelegramAuth` hook (SDK loading, user detection)
- [ ] **4.10** Build `AuthScreen` component (welcome, terms, trial info)
- [ ] **4.11** Build `ContentFeed` component (vertical swipe cards, post actions)
- [ ] **4.12** Build `CreatePost` component (simplified form, AI generation)
- [ ] **4.13** Build `AccountSettings` component (profile, connected platforms, subscription)
- [ ] **4.14** Build `PerformanceStats` component (last 3 posts, total views)
- [ ] **4.15** Implement TMA deep linking for bot command routing
- [ ] **4.16** Add loading states, error handling, toast notifications

## Phase 5: Vite Web Application (Main Frontend)

- [ ] **5.1** Scaffold Vite + React/TypeScript project (`dede-frontend/`)
- [ ] **5.2** Set up routing (React Router): auth, feed, create, account, analytics
- [ ] **5.3** Build shared UI component library (buttons, cards, modals, forms)

### Auth Pages

- [ ] **5.4** Build Login page (email/password, social login buttons)
- [ ] **5.5** Build Register page (email/password, subscription plan selection)
- [ ] **5.6** Build OTP Verification page
- [ ] **5.7** Build Onboarding flow (first-time setup, trial activation)
- [ ] **5.8** Build Password Reset flow

### Main Feed

- [ ] **5.9** Build infinite-scroll feed grid with post cards
- [ ] **5.10** Implement filters bar (vibe, category, date, aspect ratio)
- [ ] **5.11** Implement sort options (newest, popular, trending)
- [ ] **5.12** Build post preview modal (full-size view, actions)
- [ ] **5.13** Implement "Post Now" flow (platform selection, confirmation)
- [ ] **5.14** Implement "Download" action
- [ ] **5.15** Implement "Save for Later" action
- [ ] **5.16** Add loading skeletons and empty states

### Content Creation Suite

- [ ] **5.17** Build "AI-Assisted Creation" form (text, image, vibe, aspect ratio)
- [ ] **5.18** Implement image source selection (upload, AI-fetch, brand logo)
- [ ] **5.19** Build live preview panel (rendered HTML/CSS post)
- [ ] **5.20** Add edit controls (text adjust, recolor, watermark reposition)
- [ ] **5.21** Build "Ad Creation" form (link input, OG preview, custom design)
- [ ] **5.22** Implement screenshot generation trigger

### Account Dashboard

- [ ] **5.23** Build Profile section (avatar, username, email)
- [ ] **5.24** Build Brand Management (logo upload, watermark toggle)
- [ ] **5.25** Build Connected Accounts (WhatsApp, Telegram status + controls)
- [ ] **5.26** Build Subscription & Billing display (plan, history, upgrade)
- [ ] **5.27** Build Automation Rules form (frequency, vibe, category, platform)

### Analytics Dashboard

- [ ] **5.28** Build Overview stats cards (total posts, views, engagement rate)
- [ ] **5.29** Build Post Performance table (filterable, sortable)
- [ ] **5.30** Build Post Detail view (full screenshot, metrics, platform breakdown)
- [ ] **5.31** Build charts (views/day line chart, category bar chart, vibe comparison)
- [ ] **5.32** Build best posting times heatmap

## Phase 6: OpenClaw AI Agent Integration

- [ ] **6.1** Deploy OpenClaw as dedicated service on Railway
- [ ] **6.2** Create "Nigerian Content Skill" (vibe calibration, category definitions)
- [ ] **6.3** Create "Post Renderer Skill" (HTML/CSS template generation)
- [ ] **6.4** Implement daily cron job (2 AM): search trends → generate 500 posts → screenshot → upload
- [ ] **6.5** Implement on-demand content generation endpoint (for user AI creation)
- [ ] **6.6** Create agent workflow for ad/link preview posts
- [ ] **6.7** Add image sourcing logic (Unsplash/Pexels API, no-watermark filter)
- [ ] **6.8** Implement content diversity logic (mix pidgin/english, categories, aspect ratios)

## Phase 7: Testing

- [ ] **7.1** Write unit tests for backend services (auth, content, messaging)
- [ ] **7.2** Write integration tests for API endpoints
- [ ] **7.3** Write database migration tests
- [ ] **7.4** Write component tests for TMA screens
- [ ] **7.5** Write component tests for Vite web app screens
- [ ] **7.6** Write E2E tests for critical user flows (auth, browse, create, post)
- [ ] **7.7** Test WhatsApp/Telegram posting with mock accounts
- [ ] **7.8** Test Paystack webhook integration

## Phase 8: Deployment & DevOps

- [ ] **8.1** Deploy `dede-api` to Railway with PostgreSQL
- [ ] **8.2** Deploy `dede-tma` to Vercel with TMA manifest
- [ ] **8.3** Deploy `dede-frontend` to Vercel with domain
- [ ] **8.4** Deploy `openclaw-integration` with cron scheduler
- [ ] **8.5** Set up database backups and monitoring
- [ ] **8.6** Configure logging and error tracking
- [ ] **8.7** Set up staging environment
- [ ] **8.8** Configure custom domain and SSL

## Phase 9: Launch Preparation

- [ ] **9.1** Security audit (JWT, input validation, rate limiting, encryption)
- [ ] **9.2** Performance optimization (caching, CDN, database indexes)
- [ ] **9.3** Create seed data (500 sample posts for demo)
- [ ] **9.4** Write documentation (API docs, user guide)
- [ ] **9.5** Set up customer support channels
- [ ] **9.6** Final end-to-end smoke test
