-- DEDE Database Schema for Supabase (PostgreSQL)
-- Run this in Supabase SQL Editor

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE,
  password_hash VARCHAR(255),
  telegram_id BIGINT UNIQUE,
  telegram_username VARCHAR(100),
  telegram_first_name VARCHAR(100),
  telegram_photo_url TEXT,
  username VARCHAR(100),
  display_name VARCHAR(100),
  brand_logo_url TEXT,
  brand_logo_public_id VARCHAR(255),
  subscription_tier VARCHAR(50) DEFAULT 'trial',
  subscription_start_date TIMESTAMPTZ,
  subscription_end_date TIMESTAMPTZ,
  auto_renewal_enabled BOOLEAN DEFAULT TRUE,
  trial_used BOOLEAN DEFAULT FALSE,
  trial_start_date TIMESTAMPTZ,
  trial_end_date TIMESTAMPTZ,
  whatsapp_connected BOOLEAN DEFAULT FALSE,
  telegram_connected BOOLEAN DEFAULT FALSE,
  auth_method VARCHAR(50) DEFAULT 'email',
  paystack_customer_id VARCHAR(255),
  last_payment_reference VARCHAR(255),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email) WHERE email IS NOT NULL;
CREATE INDEX idx_users_telegram_id ON users(telegram_id) WHERE telegram_id IS NOT NULL;

-- Content table
CREATE TABLE content (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(255),
  description TEXT,
  body_text TEXT,
  html_template TEXT,
  css_styling TEXT,
  image_urls JSONB DEFAULT '[]',
  vibe VARCHAR(50) CHECK (vibe IN ('pidgin', 'english', 'mix')),
  category VARCHAR(50) CHECK (category IN ('politics', 'humor', 'motivation', 'relationships', 'quotes', 'news', 'other')),
  aspect_ratio VARCHAR(20) CHECK (aspect_ratio IN ('9:16', '1:1', '16:9')),
  created_by_agent BOOLEAN DEFAULT FALSE,
  created_by_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  is_ad BOOLEAN DEFAULT FALSE,
  is_ai_generated BOOLEAN DEFAULT FALSE,
  og_image_url TEXT,
  og_gif_url TEXT,
  screenshot_url TEXT,
  screenshot_generated_at TIMESTAMPTZ,
  status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  views INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  published_at TIMESTAMPTZ
);

CREATE INDEX idx_content_vibe ON content(vibe);
CREATE INDEX idx_content_category ON content(category);
CREATE INDEX idx_content_status ON content(status);
CREATE INDEX idx_content_created_at ON content(created_at DESC);

-- User content interactions
CREATE TABLE user_content (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  content_id UUID NOT NULL REFERENCES content(id) ON DELETE CASCADE,
  interaction_type VARCHAR(20) CHECK (interaction_type IN ('viewed', 'shared', 'downloaded', 'posted', 'saved')),
  posted_to_platform VARCHAR(20) CHECK (posted_to_platform IN ('whatsapp', 'telegram', 'both')),
  posted_at TIMESTAMPTZ,
  posted_message_id VARCHAR(255),
  screenshot_generated BOOLEAN DEFAULT FALSE,
  screenshot_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, content_id, interaction_type)
);

CREATE INDEX idx_user_content_user_id ON user_content(user_id);
CREATE INDEX idx_user_content_content_id ON user_content(content_id);

-- Subscriptions
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  plan VARCHAR(50) CHECK (plan IN ('monthly', '2month', '3month', '6month', 'yearly')),
  amount_in_naira INT,
  duration_months INT,
  paystack_reference VARCHAR(255),
  paystack_customer_id VARCHAR(255),
  status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'successful', 'failed', 'cancelled', 'refunded')),
  started_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  auto_renewal_enabled BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  cancelled_at TIMESTAMPTZ
);

CREATE INDEX idx_subscriptions_user_id ON subscriptions(user_id);
CREATE INDEX idx_subscriptions_status ON subscriptions(status);

-- Payment transactions
CREATE TABLE payment_transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  subscription_id UUID REFERENCES subscriptions(id) ON DELETE SET NULL,
  amount_in_naira INT,
  currency VARCHAR(10) DEFAULT 'NGN',
  payment_method VARCHAR(50) CHECK (payment_method IN ('paystack_transfer', 'paystack_card', 'dedicated_account')),
  paystack_reference VARCHAR(255),
  paystack_authorization VARCHAR(255),
  dedicated_account_number VARCHAR(20),
  status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'successful', 'failed', 'cancelled')),
  initiated_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_payment_transactions_user_id ON payment_transactions(user_id);

-- WhatsApp connected accounts
CREATE TABLE whatsapp_accounts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  phone_number VARCHAR(20),
  display_name VARCHAR(100),
  connection_method VARCHAR(50) DEFAULT 'baileys' CHECK (connection_method IN ('baileys', 'whatsapp-web-api', 'official-business-api')),
  auth_token TEXT,
  session_data TEXT,
  status VARCHAR(20) DEFAULT 'disconnected' CHECK (status IN ('connected', 'disconnected', 'error', 'expired')),
  last_sync_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_whatsapp_accounts_user_id ON whatsapp_accounts(user_id);

-- Telegram connected accounts
CREATE TABLE telegram_accounts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  chat_id VARCHAR(50),
  username VARCHAR(100),
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  auth_token TEXT,
  bot_username VARCHAR(100),
  status VARCHAR(20) DEFAULT 'disconnected' CHECK (status IN ('connected', 'disconnected', 'error')),
  last_sync_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_telegram_accounts_user_id ON telegram_accounts(user_id);

-- Automation rules
CREATE TABLE automation_rules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  enabled BOOLEAN DEFAULT FALSE,
  posting_frequency VARCHAR(50) CHECK (posting_frequency IN ('daily', 'twice_daily', 'every_3_hours', 'weekly')),
  preferred_time_of_day JSONB DEFAULT '{"hour": 21, "minute": 0, "timezone": "Africa/Lagos"}',
  vibe_preference VARCHAR(50) DEFAULT 'mix' CHECK (vibe_preference IN ('pidgin', 'english', 'mix', 'random')),
  category_filters JSONB DEFAULT '[]',
  excluded_categories JSONB DEFAULT '[]',
  auto_post_platform VARCHAR(20) DEFAULT 'both' CHECK (auto_post_platform IN ('whatsapp', 'telegram', 'both')),
  include_trending_only BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  last_executed_at TIMESTAMPTZ
);

CREATE INDEX idx_automation_rules_user_id ON automation_rules(user_id);

-- Performance events
CREATE TABLE performance_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_content_id UUID REFERENCES user_content(id) ON DELETE CASCADE,
  event_type VARCHAR(20) CHECK (event_type IN ('view', 'share', 'save', 'click', 'reaction')),
  platform VARCHAR(20) CHECK (platform IN ('whatsapp', 'telegram', 'website')),
  source_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_performance_events_user_content_id ON performance_events(user_content_id);
CREATE INDEX idx_performance_events_created_at ON performance_events(created_at DESC);

-- Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE content ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE whatsapp_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE telegram_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE automation_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE performance_events ENABLE ROW LEVEL SECURITY;

-- RLS policies
CREATE POLICY "Users can read own data" ON users FOR SELECT USING (id = auth.uid());
CREATE POLICY "Users can update own data" ON users FOR UPDATE USING (id = auth.uid());
CREATE POLICY "Anyone can read published content" ON content FOR SELECT USING (status = 'published');
CREATE POLICY "Users can read own content" ON content FOR SELECT USING (created_by_user_id = auth.uid());
CREATE POLICY "Users can read own interactions" ON user_content FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can insert own interactions" ON user_content FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can read own subscriptions" ON subscriptions FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can read own transactions" ON payment_transactions FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can read own whatsapp" ON whatsapp_accounts FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can read own telegram" ON telegram_accounts FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can read own automation" ON automation_rules FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can manage own automation" ON automation_rules FOR ALL USING (user_id = auth.uid());

-- Functions
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_user_content_updated_at
  BEFORE UPDATE ON user_content FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_whatsapp_accounts_updated_at
  BEFORE UPDATE ON whatsapp_accounts FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_telegram_accounts_updated_at
  BEFORE UPDATE ON telegram_accounts FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_automation_rules_updated_at
  BEFORE UPDATE ON automation_rules FOR EACH ROW EXECUTE FUNCTION update_updated_at();
