/*
  # Add Fake News Analysis Table

  1. New Tables
    - `fake_news_analyses`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to profiles)
      - `input` (text, the URL or text that was analyzed)
      - `input_type` (text, 'url' or 'text')
      - `credibility_score` (integer, 0-100)
      - `verdict` (text, e.g., 'Reliable', 'Questionable', 'Fake')
      - `source_reliability` (text, source category)
      - `analysis_factors` (jsonb, detailed analysis factors)
      - `cross_check_sources` (jsonb, array of cross-check sources)
      - `analysis_text` (text, human-readable analysis)
      - `detection_method` (text, method used for analysis)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on `fake_news_analyses` table
    - Add policies for users to manage their own analyses
*/

-- Create fake news analyses table
CREATE TABLE IF NOT EXISTS fake_news_analyses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  input text NOT NULL,
  input_type text NOT NULL CHECK (input_type IN ('url', 'text')),
  credibility_score integer NOT NULL CHECK (credibility_score >= 0 AND credibility_score <= 100),
  verdict text NOT NULL,
  source_reliability text,
  analysis_factors jsonb DEFAULT '{}',
  cross_check_sources jsonb DEFAULT '[]',
  analysis_text text,
  detection_method text,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE fake_news_analyses ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can insert own analyses"
  ON fake_news_analyses
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view own analyses"
  ON fake_news_analyses
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own analyses"
  ON fake_news_analyses
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own analyses"
  ON fake_news_analyses
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_fake_news_analyses_user_id ON fake_news_analyses(user_id);
CREATE INDEX IF NOT EXISTS idx_fake_news_analyses_created_at ON fake_news_analyses(created_at);
CREATE INDEX IF NOT EXISTS idx_fake_news_analyses_credibility_score ON fake_news_analyses(credibility_score);