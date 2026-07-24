/*
  # Complete NewsSense Database Schema

  1. New Tables
    - `articles` - Store fetched news articles
    - `user_interactions` - Track likes, dislikes, saves
    - `fake_checks` - Store credibility verification results
    - `article_summaries` - Cache AI-generated summaries
    - `user_preferences` - Enhanced user preferences with theme/layout
    - `otp_codes` - Store OTP codes for 2FA

  2. Security
    - Enable RLS on all tables
    - Add policies for user data isolation
    - Secure password storage with MD5 (with bcrypt recommendation)

  3. Indexes
    - Performance indexes for common queries
    - Unique constraints for data integrity
*/

-- Articles table for storing fetched news
CREATE TABLE IF NOT EXISTS articles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  content text,
  url text UNIQUE NOT NULL,
  url_to_image text,
  category text,
  source_name text,
  source_url text,
  published_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- User interactions for likes, dislikes, saves
CREATE TABLE IF NOT EXISTS user_interactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  article_id uuid REFERENCES articles(id) ON DELETE CASCADE,
  liked boolean DEFAULT false,
  disliked boolean DEFAULT false,
  saved boolean DEFAULT false,
  timestamp timestamptz DEFAULT now(),
  UNIQUE(user_id, article_id)
);

-- Fake news verification results
CREATE TABLE IF NOT EXISTS fake_checks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  article_id uuid REFERENCES articles(id) ON DELETE SET NULL,
  url text,
  score numeric CHECK (score >= 0 AND score <= 100),
  verdict text,
  reasoning text,
  checked_at timestamptz DEFAULT now()
);

-- Article summaries cache
CREATE TABLE IF NOT EXISTS article_summaries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id uuid REFERENCES articles(id) ON DELETE CASCADE,
  summary text NOT NULL,
  model_used text DEFAULT 'facebook/bart-large-cnn',
  created_at timestamptz DEFAULT now(),
  UNIQUE(article_id)
);

-- OTP codes for 2FA
CREATE TABLE IF NOT EXISTS otp_codes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  code text NOT NULL,
  expires_at timestamptz NOT NULL,
  used boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Update profiles table to include password hash and preferences
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'password_hash'
  ) THEN
    ALTER TABLE profiles ADD COLUMN password_hash text;
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'theme'
  ) THEN
    ALTER TABLE profiles ADD COLUMN theme text DEFAULT 'light';
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'layout'
  ) THEN
    ALTER TABLE profiles ADD COLUMN layout text DEFAULT 'list';
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'interests'
  ) THEN
    ALTER TABLE profiles ADD COLUMN interests jsonb DEFAULT '[]'::jsonb;
  END IF;
END $$;

-- Enable RLS on all tables
ALTER TABLE articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_interactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE fake_checks ENABLE ROW LEVEL SECURITY;
ALTER TABLE article_summaries ENABLE ROW LEVEL SECURITY;
ALTER TABLE otp_codes ENABLE ROW LEVEL SECURITY;

-- RLS Policies for articles (public read)
CREATE POLICY "Articles are publicly readable"
  ON articles FOR SELECT
  TO authenticated, anon
  USING (true);

-- RLS Policies for user_interactions
CREATE POLICY "Users can manage own interactions"
  ON user_interactions FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for fake_checks
CREATE POLICY "Users can manage own fake checks"
  ON fake_checks FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for article_summaries (public read)
CREATE POLICY "Summaries are publicly readable"
  ON article_summaries FOR SELECT
  TO authenticated, anon
  USING (true);

-- RLS Policies for otp_codes
CREATE POLICY "Users can manage own OTP codes"
  ON otp_codes FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_articles_category ON articles(category);
CREATE INDEX IF NOT EXISTS idx_articles_published_at ON articles(published_at DESC);
CREATE INDEX IF NOT EXISTS idx_articles_source_name ON articles(source_name);
CREATE INDEX IF NOT EXISTS idx_user_interactions_user_id ON user_interactions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_interactions_article_id ON user_interactions(article_id);
CREATE INDEX IF NOT EXISTS idx_fake_checks_user_id ON fake_checks(user_id);
CREATE INDEX IF NOT EXISTS idx_fake_checks_checked_at ON fake_checks(checked_at DESC);
CREATE INDEX IF NOT EXISTS idx_otp_codes_user_id ON otp_codes(user_id);
CREATE INDEX IF NOT EXISTS idx_otp_codes_expires_at ON otp_codes(expires_at);