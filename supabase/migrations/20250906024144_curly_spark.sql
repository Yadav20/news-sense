/*
  # Add view mode and theme preferences

  1. Changes
    - Add viewMode column to user_preferences table
    - Update default preferences to include viewMode and theme
    - Add index for better performance

  2. Security
    - Maintain existing RLS policies
*/

-- Add viewMode column to user_preferences
ALTER TABLE user_preferences 
ADD COLUMN IF NOT EXISTS view_mode text DEFAULT 'list';

-- Update existing records to have default view_mode
UPDATE user_preferences 
SET view_mode = 'list' 
WHERE view_mode IS NULL;

-- Update the default notifications JSON to be more comprehensive
ALTER TABLE user_preferences 
ALTER COLUMN notifications SET DEFAULT '{
  "savedItems": {"push": true, "email": false}, 
  "videoAlerts": {"push": true, "email": false}, 
  "breakingNews": {"push": true, "email": true}, 
  "dailySummary": {"push": false, "email": true}, 
  "weeklyDigest": {"push": false, "email": true}, 
  "topicsFollowed": {"push": true, "email": true}
}'::jsonb;

-- Add index for better performance on user_id lookups
CREATE INDEX IF NOT EXISTS idx_user_preferences_user_id ON user_preferences(user_id);