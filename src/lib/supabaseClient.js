import { createClient } from "@supabase/supabase-js";

// --- Configuration ---

// Get environment variables for Supabase access
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

/**
 * Checks if the necessary Supabase environment variables are configured and not using placeholders.
 * @returns {boolean} True if Supabase configuration appears valid.
 */
export const isSupabaseConfigured = () =>
  !!supabaseUrl &&
  !!supabaseAnonKey &&
  !supabaseUrl.includes("your_supabase_project_url_here") &&
  !supabaseAnonKey.includes("your_supabase_anon_key_here");

// --- Supabase Client Initialization ---

/**
 * Creates and exports the Supabase client instance.
 * Initializes only if configuration is deemed valid, otherwise exports null (Demo Mode).
 */
export const supabase = isSupabaseConfigured()
  ? createClient(supabaseUrl, supabaseAnonKey, {
      // Auth configuration for handling session persistence
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
      },
      // Global configuration, setting a custom header for tracking
      global: {
        headers: { "x-client-info": "NewsSense-Web" },
      },
    })
  : null;

// Console log for initialization status
console.log("Supabase client initialized:", {
  url: supabaseUrl,
  configured: isSupabaseConfigured(),
  activeClient: !!supabase,
});

// --- Database Service Methods (dbService) ---

/**
 * Abstraction layer for all Supabase data interactions.
 */
export const dbService = {
  
  // --- Profile operations ---
  
  /** Fetches a user's profile data. */
  async getProfile(userId) {
    if (!supabase) return null;
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) throw error;
    return data;
  },

  /** Updates a user's profile data. */
  async updateProfile(userId, updates) {
    if (!supabase) return null;
    const { data, error } = await supabase
      .from('profiles')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // --- User preferences operations ---

  /** Fetches a user's preference settings. */
  async getUserPreferences(userId) {
    if (!supabase) return null;
    const { data, error } = await supabase
      .from('user_preferences')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle(); 

    if (error) throw error;
    return data;
  },

  /** Inserts or updates a user's preferences (UPSERT operation). */
  async updateUserPreferences(userId, preferences) {
    if (!supabase) return null;
    const { data, error } = await supabase
      .from('user_preferences')
      .upsert({
        user_id: userId,
        ...preferences,
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // --- Saved articles operations ---

  /** Fetches all articles saved by a specific user. */
  async getSavedArticles(userId) {
    if (!supabase) return [];
    const { data, error } = await supabase
      .from('saved_articles')
      .select('*')
      .eq('user_id', userId)
      .order('saved_at', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  /** Saves a single article for a user. */
  async saveArticle(userId, article) {
    if (!supabase) return null;
    const { data, error } = await supabase
      .from('saved_articles')
      .insert({
        user_id: userId,
        article_url: article.url,
        title: article.title,
        description: article.description,
        source_name: article.source?.name,
        image_url: article.urlToImage,
        published_at: article.publishedAt,
        category: article.category,
        saved_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  /** Removes a saved article based on its URL. */
  async unsaveArticle(userId, articleUrl) {
    if (!supabase) return null;
    const { error } = await supabase
      .from('saved_articles')
      .delete()
      .eq('user_id', userId)
      .eq('article_url', articleUrl);

    if (error) throw error;
  },

  // --- Article interactions operations (like, dislike, read, share) ---

  /** Fetches a user's history of interactions with articles. */
  async getArticleInteractions(userId) {
    if (!supabase) return [];
    const { data, error } = await supabase
      .from('article_interactions')
      .select('*')
      .eq('user_id', userId);

    if (error) throw error;
    return data || [];
  },

  /** Records a new interaction for an article (e.g., 'like', 'read'). */
  async addInteraction(userId, articleUrl, interactionType) {
    if (!supabase) return null;
    const { data, error } = await supabase
      .from('article_interactions')
      .upsert({ 
        user_id: userId,
        article_url: articleUrl,
        interaction_type: interactionType,
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  /** Removes a specific interaction (e.g., unliking an article). */
  async removeInteraction(userId, articleUrl, interactionType) {
    if (!supabase) return null;
    const { error } = await supabase
      .from('article_interactions')
      .delete()
      .eq('user_id', userId)
      .eq('article_url', articleUrl)
      .eq('interaction_type', interactionType);

    if (error) throw error;
  },

  // --- Article summaries operations ---

  /** Saves a user-generated or AI-generated article summary. */
  async saveSummary(userId, summaryData) {
    if (!supabase) return null;
    const { data, error } = await supabase
      .from('article_summaries')
      .upsert({
        user_id: userId,
        article_url: summaryData.articleUrl,
        original_content: summaryData.originalContent,
        summary: summaryData.summary,
        summary_type: summaryData.summaryType,
        tags: summaryData.tags,
        credibility_score: summaryData.credibilityScore,
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  /** Fetches a user's saved summary history. */
  async getUserSummaries(userId) {
    if (!supabase) return [];
    const { data, error } = await supabase
      .from('article_summaries')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  },
};
