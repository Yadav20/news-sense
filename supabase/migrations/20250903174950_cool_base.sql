/*
  # Articles and User Interactions

  1. New Tables
    - `saved_articles`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references profiles.id)
      - `article_url` (text)
      - `title` (text)
      - `description` (text)
      - `source_name` (text)
      - `image_url` (text)
      - `published_at` (timestamp)
      - `category` (text)
      - `saved_at` (timestamp)

    - `article_interactions`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references profiles.id)
      - `article_url` (text)
      - `interaction_type` (text) -- 'like', 'dislike', 'share'
      - `created_at` (timestamp)

    - `article_summaries`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references profiles.id)
      - `article_url` (text)
      - `original_content` (text)
      - `summary` (text)
      - `summary_type` (text) -- 'concise', 'detailed'
      - `tags` (jsonb)
      - `credibility_score` (integer)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to manage their own data
    - Create indexes for performance
*/

-- Create saved articles table
CREATE TABLE IF NOT EXISTS saved_articles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  article_url text NOT NULL,
  title text NOT NULL,
  description text,
  source_name text,
  image_url text,
  published_at timestamptz,
  category text,
  saved_at timestamptz DEFAULT now(),
  UNIQUE(user_id, article_url)
);

-- Create article interactions table
CREATE TABLE IF NOT EXISTS article_interactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  article_url text NOT NULL,
  interaction_type text NOT NULL CHECK (interaction_type IN ('like', 'dislike', 'share')),
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, article_url, interaction_type)
);

-- Create article summaries table
CREATE TABLE IF NOT EXISTS article_summaries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  article_url text NOT NULL,
  original_content text,
  summary text NOT NULL,
  summary_type text DEFAULT 'concise' CHECK (summary_type IN ('concise', 'detailed')),
  tags jsonb DEFAULT '[]'::jsonb,
  credibility_score integer,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, article_url, summary_type)
);

-- Enable RLS
ALTER TABLE saved_articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE article_interactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE article_summaries ENABLE ROW LEVEL SECURITY;

-- Saved articles policies
CREATE POLICY "Users can view own saved articles"
  ON saved_articles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own saved articles"
  ON saved_articles
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own saved articles"
  ON saved_articles
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Article interactions policies
CREATE POLICY "Users can view own interactions"
  ON article_interactions
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own interactions"
  ON article_interactions
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own interactions"
  ON article_interactions
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own interactions"
  ON article_interactions
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Article summaries policies
CREATE POLICY "Users can view own summaries"
  ON article_summaries
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own summaries"
  ON article_summaries
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own summaries"
  ON article_summaries
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own summaries"
  ON article_summaries
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_saved_articles_user_id ON saved_articles(user_id);
CREATE INDEX IF NOT EXISTS idx_saved_articles_category ON saved_articles(category);
CREATE INDEX IF NOT EXISTS idx_article_interactions_user_id ON article_interactions(user_id);
CREATE INDEX IF NOT EXISTS idx_article_interactions_type ON article_interactions(interaction_type);
CREATE INDEX IF NOT EXISTS idx_article_summaries_user_id ON article_summaries(user_id);