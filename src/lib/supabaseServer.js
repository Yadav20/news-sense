import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

// Use process.env for Node.js backend
const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = () => {
    return supabaseUrl &&
           supabaseAnonKey &&
           supabaseUrl !== 'your_supabase_project_url_here' &&
           supabaseAnonKey !== 'your_supabase_anon_key_here';
};

export const supabase = isSupabaseConfigured()
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null;