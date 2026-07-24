// AuthContext.jsx
import React, { createContext, useContext, useState, useEffect, useMemo, useRef } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient.js';
import toast from 'react-hot-toast';

// Log Supabase configuration status for debugging
console.log("🌍 VITE_SUPABASE_URL:", import.meta.env.VITE_SUPABASE_URL);
console.log("🔑 VITE_SUPABASE_ANON_KEY:", import.meta.env.VITE_SUPABASE_ANON_KEY?.slice(0, 10) + "...");

// Create the context object
const AuthContext = createContext({});

/**
 * Hook to consume the auth context. Throws an error if used outside AuthProvider.
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

/* ---------------------------
   Local DB abstraction (dbService)
   Handles all direct interactions with the Supabase tables.
   --------------------------- */
const dbService = {
  /** Fetches a user's profile data from the 'profiles' table. */
  getProfile: async (userId) => {
    try {
      const resp = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();
      return resp;
    } catch (error) {
      console.error('dbService.getProfile unexpected error', error);
      return { data: null, error };
    }
  },

  /** Fetches a user's preferences from the 'user_preferences' table. */
  getUserPreferences: async (userId) => {
    try {
      const resp = await supabase
        .from('user_preferences')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();
      return resp;
    } catch (error) {
      console.error('dbService.getUserPreferences unexpected error', error);
      return { data: null, error };
    }
  },

  /** Fetches all articles saved by a user, ordered by save date. */
  getSavedArticles: async (userId) => {
    try {
      const resp = await supabase
        .from('saved_articles')
        .select('*')
        .eq('user_id', userId)
        .order('saved_at', { ascending: false });
      return resp;
    } catch (error) {
      console.error('dbService.getSavedArticles unexpected error', error);
      return { data: null, error };
    }
  },

  /** Fetches all user interactions (like/dislike/read/share) for articles. */
  getArticleInteractions: async (userId) => {
    try {
      const resp = await supabase
        .from('article_interactions')
        .select('*')
        .eq('user_id', userId);
      return resp;
    } catch (error) {
      console.error('dbService.getArticleInteractions unexpected error', error);
      return { data: null, error };
    }
  },

  /** Updates fields in the user's profile row. */
  updateProfile: async (userId, updates) => {
    try {
      const resp = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', userId)
        .maybeSingle();
      return resp;
    } catch (error) {
      console.error('dbService.updateProfile unexpected error', error);
      return { data: null, error };
    }
  },

  /** Inserts a new saved article record into the 'saved_articles' table. */
  saveArticle: async (userId, article) => {
    try {
      const toInsert = {
        user_id: userId,
        article_url: article.url,
        title: article.title,
        description: article.description ?? null,
        source_name: article.source?.name ?? null,
        image_url: article.urlToImage ?? null,
        published_at: article.publishedAt ?? null,
        category: article.category ?? null,
        saved_at: new Date().toISOString()
      };

      const { data, error } = await supabase
        .from('saved_articles')
        .insert(toInsert)
        .select()
        .single();

      return { data, error };
    } catch (error) {
      console.error('dbService.saveArticle unexpected error', error);
      return { data: null, error };
    }
  },


  /** Deletes a saved article record based on user ID and article URL. */
  unsaveArticle: async (userId, articleUrl) => {
    try {
      const { error } = await supabase
        .from('saved_articles')
        .delete()
        .match({ user_id: userId, article_url: articleUrl });
      return { data: null, error };
    } catch (error) {
      console.error('dbService.unsaveArticle unexpected error', error);
      return { data: null, error };
    }
  },

  /** Inserts a new article interaction (like, dislike, read, share). */
  addInteraction: async (userId, articleUrl, interactionType) => {
    try {
      const toInsert = {
        user_id: userId,
        article_url: articleUrl,
        interaction_type: interactionType,
        created_at: new Date().toISOString()
      };
      // The database handles the insertion
      const { error } = await supabase.from('article_interactions').insert(toInsert);
      return { data: null, error };
    } catch (error) {
      console.error('dbService.addInteraction unexpected error', error);
      return { data: null, error };
    }
  },

  /** Removes a specific article interaction. */
  removeInteraction: async (userId, articleUrl, interactionType) => {
    try {
      const { error } = await supabase
        .from('article_interactions')
        .delete()
        .match({ user_id: userId, article_url: articleUrl, interaction_type: interactionType });
      return { data: null, error };
    } catch (error) {
      console.error('dbService.removeInteraction unexpected error', error);
      return { data: null, error };
    }
  },

  /** Inserts or updates user preferences, using 'user_id' as the conflict key. */
  upsertUserPreferences: async (userId, newPreferences) => {
    try {
      const toInsert = {
        user_id: userId,
        categories: newPreferences.categories ?? [],
        notifications: newPreferences.notifications ?? {},
        theme: newPreferences.theme ?? 'light',
        language: newPreferences.language ?? 'en',
        view_mode: newPreferences.view_mode ?? 'default',
        updated_at: new Date().toISOString()
      };

      const { data, error } = await supabase
        .from('user_preferences')
        .upsert(toInsert, { onConflict: 'user_id' })
        .select()
        .maybeSingle();

      return { data, error };
    } catch (error) {
      console.error('dbService.upsertUserPreferences unexpected error', error);
      return { data: null, error };
    }
  }

};

/* ---------------------------
   AuthProvider Component
   Manages all global state related to user session and data.
   --------------------------- */
export const AuthProvider = ({ children }) => {
  // --- Core Auth State ---
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);

  // --- User Data State ---
  // Authoritative server-side preferences (or defaults for guests)
  const [preferences, setPreferences] = useState({
    categories: [],
    // Default structure for notifications (even if some are not implemented, the structure is maintained)
    notifications: {
      dailySummary: { email: true, push: false },
      videoAlerts: { email: false, push: true },
      topicsFollowed: { email: true, push: true },
      breakingNews: { email: true, push: true },
      weeklyDigest: { email: true, push: false },
      savedItems: { email: false, push: true }
    },
    theme: 'light',
    language: 'en'
  });
  const [localPreferences, setLocalPreferences] = useState({}); // Guest/local preferences from localStorage
  const [savedArticles, setSavedArticles] = useState([]);
  const [articleInteractions, setArticleInteractions] = useState([]);
  const [loading, setLoading] = useState(true);

  // --- Realtime Management ---
  // Ref to hold the active Supabase Realtime channel subscriptions
  const realtimeChannelsRef = useRef({});

  // Keys for local storage caching
  const CACHE_KEYS = {
    PROFILE: 'cachedProfile',
    PREFERENCES: 'cachedPreferences',
    LOCAL_PREFS: 'guestPreferences'
  };

  /** ---------------------------
   * Local preferences persistence (guest mode & caching)
   * --------------------------- */
  useEffect(() => {
    // 1. Restore guest/local preferences from localStorage on mount
    try {
      const stored = localStorage.getItem(CACHE_KEYS.LOCAL_PREFS);
      if (stored) {
        setLocalPreferences(JSON.parse(stored));
      }
    } catch (e) {
      console.error('Failed to parse local/guest preferences', e);
    }

    // 2. Restore cached profile/preferences for a faster perceived load time
    try {
      const cachedProfile = localStorage.getItem(CACHE_KEYS.PROFILE);
      const cachedPreferences = localStorage.getItem(CACHE_KEYS.PREFERENCES);
      if (cachedProfile && !profile) {
        setProfile(JSON.parse(cachedProfile));
      }
      if (cachedPreferences && (!preferences || (preferences?.categories?.length === 0 && Object.keys(preferences).length > 0))) {
        setPreferences(JSON.parse(cachedPreferences));
      }
    } catch (e) {
      console.error('Failed to parse cached profile/preferences', e);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Run once on mount

  // Sync localPreferences state to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem(CACHE_KEYS.LOCAL_PREFS, JSON.stringify(localPreferences));
    } catch (e) {
      console.error('Failed to save local preferences to localStorage', e);
    }
  }, [localPreferences]);

  // Sync profile and preferences state to local cache for fast reloads
  useEffect(() => {
    try {
      if (profile) localStorage.setItem(CACHE_KEYS.PROFILE, JSON.stringify(profile));
      if (preferences) localStorage.setItem(CACHE_KEYS.PREFERENCES, JSON.stringify(preferences));
    } catch (e) {
      console.error('Failed to cache profile/preferences', e);
    }
  }, [profile, preferences]);

  /** ---------------------------
   * Auth initialization & session handling
   * --------------------------- */
  useEffect(() => {
    if (!isSupabaseConfigured()) {
      // Handle demo mode when Supabase keys are missing
      setLoading(false);
      return;
    }

    // Attempt to retrieve the current session immediately on mount
    supabase.auth.getSession()
      .then(({ data }) => {
        const session = data?.session ?? null;
        const sessUser = session?.user ?? null;
        setUser(sessUser);
        if (sessUser) {
          const userId = sessUser.id ?? sessUser?.sub ?? null;
          if (userId) {
            console.log("✅ Supabase session active for:", userId);
            fetchUserData(userId);
          }
        }
      })
      .catch(err => {
        console.error('Error fetching session during init', err);
      })
      .finally(() => setLoading(false));

    // Set up listener for auth state changes (sign in, sign out, token refresh)
    const { data: { subscription } = {} } = supabase.auth.onAuthStateChange(async (event, session) => {
      try {
        const sessUser = session?.user ?? null;

        if (sessUser) {
          const userId = sessUser.id ?? sessUser?.sub ?? null;
          console.log("✅ Auth change detected:", event, "User ID:", userId);
          setUser(sessUser);

          if (userId) {
            // Fetch fresh data and merge any existing guest preferences
            await fetchUserData(userId, { mergeLocal: true });
          }
        } else {
          console.log("🚪 User signed out or no session");
          resetUserData();
          setUser(null);
        }
      } catch (e) {
        console.error("onAuthStateChange handler error", e);
      } finally {
        setLoading(false);
      }
    });

    // Cleanup function to unsubscribe the listener on unmount
    return () => {
      if (subscription && typeof subscription.unsubscribe === 'function') {
        try { subscription.unsubscribe(); } catch (e) { /* ignore */ }
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** ---------------------------
   * Realtime subscriptions management helper
   * Unsubscribes all active channels to ensure a clean slate.
   * --------------------------- */
  const cleanupRealtimeChannels = () => {
    try {
      // Use modern Supabase SDK method if available, otherwise use ref fallback
      if (supabase && typeof supabase.removeAllChannels === 'function') {
        supabase.removeAllChannels();
      } else {
        Object.values(realtimeChannelsRef.current).forEach(ch => {
          try {
            if (ch && typeof ch.unsubscribe === 'function') ch.unsubscribe();
          } catch (e) { /* ignore */ }
        });
      }
    } catch (e) {
      console.error('Error cleaning up realtime channels', e);
    } finally {
      realtimeChannelsRef.current = {};
    }
  };

  /** ---------------------------
   * Setup realtime listeners for user-specific data
   * Listens for changes to saved articles, interactions, and preferences for the logged-in user.
   * --------------------------- */
  const subscribeToRealtime = (userId) => {
    if (!userId || !isSupabaseConfigured()) return;

    cleanupRealtimeChannels();

    try {
      // 1. saved_articles channel: Updates local state when articles are saved/removed elsewhere
      const savedChannel = supabase
        .channel(`saved_articles_changes:${userId}`)
        .on('postgres_changes',
          { event: '*', schema: 'public', table: 'saved_articles', filter: `user_id=eq.${userId}` },
          (payload) => {
            // (Realtime state update logic for saved articles)
            const event = payload?.eventType ?? payload?.type ?? null;
            if (event === 'INSERT') {
              setSavedArticles(prev => [payload.new, ...prev]);
            } else if (event === 'DELETE') {
              setSavedArticles(prev => prev.filter(a => a.article_url !== payload.old.article_url));
            } else if (event === 'UPDATE') {
              setSavedArticles(prev => prev.map(a => a.article_url === payload.new.article_url ? payload.new : a));
            }
          }
        )
        .subscribe();
      realtimeChannelsRef.current.saved = savedChannel;

      // 2. interactions channel: Updates local state when likes/dislikes/reads change
      const interactionsChannel = supabase
        .channel(`interactions_changes:${userId}`)
        .on('postgres_changes',
          { event: '*', schema: 'public', table: 'article_interactions', filter: `user_id=eq.${userId}` },
          (payload) => {
            // (Realtime state update logic for interactions)
            const event = payload?.eventType ?? payload?.type ?? null;
            if (event === 'INSERT') {
              // Ensure uniqueness based on article_url and interaction_type
              setArticleInteractions(prev => [
                ...prev.filter(i => !(i.article_url === payload.new.article_url && i.interaction_type === payload.new.interaction_type)),
                payload.new
              ]);
            } else if (event === 'DELETE') {
              // Deletes are handled by filtering the old ID
              setArticleInteractions(prev => prev.filter(i => i.id !== payload.old.id));
            } else if (event === 'UPDATE') {
              // Updates are handled by mapping the new data
              setArticleInteractions(prev => prev.map(i => i.id === payload.new.id ? payload.new : i));
            }
          }
        )
        .subscribe();
      realtimeChannelsRef.current.interactions = interactionsChannel;

      // 3. preferences channel: Updates preferences state immediately on change
      const prefsChannel = supabase
        .channel(`preferences_changes:${userId}`)
        .on('postgres_changes',
          { event: '*', schema: 'public', table: 'user_preferences', filter: `user_id=eq.${userId}` },
          (payload) => {
            // (Realtime state update logic for preferences)
            const event = payload?.eventType ?? payload?.type ?? null;
            if (payload.new && (event === 'INSERT' || event === 'UPDATE')) {
              setPreferences(payload.new);
            } else if (event === 'DELETE') {
              // Fallback to default preferences upon deletion
              setPreferences(prev => ({ ...prev, categories: [] }));
            }
          }
        )
        .subscribe();
      realtimeChannelsRef.current.preferences = prefsChannel;
    } catch (e) {
      console.error('subscribeToRealtime unexpected error', e);
    }
  };

  /** ---------------------------
   * fetchUserData: Parallel load of all user-specific data from Supabase.
   * @param {string} userId - The ID of the authenticated user.
   * @param {object} opts - Options, including 'mergeLocal' flag to merge guest data.
   * --------------------------- */
  const fetchUserData = async (userId, opts = { mergeLocal: false }) => {
    if (!userId) return console.warn("fetchUserData invoked without userId");

    setLoading(true);
    try {
      // Parallelize server queries for speed
      const [
        profileResp,
        preferencesResp,
        savedArticlesResp,
        interactionsResp,
      ] = await Promise.all([
        dbService.getProfile(userId),
        dbService.getUserPreferences(userId),
        dbService.getSavedArticles(userId),
        dbService.getArticleInteractions(userId),
      ]);

      // PROFILE
      setProfile(profileResp?.data ?? null);

      // PREFERENCES
      if (!preferencesResp?.error) {
        const serverPrefs = preferencesResp?.data
          ? {
            categories: preferencesResp.data.categories ?? [],
            notifications: preferencesResp.data.notifications ?? {},
            theme: preferencesResp.data.theme ?? "light",
            language: preferencesResp.data.language ?? "en",
            view_mode: preferencesResp.data.view_mode ?? "default",
          }
          : null;

        // Handle guest data merge upon sign-in/sign-up
        if (
          opts.mergeLocal &&
          localPreferences &&
          Object.keys(localPreferences).length > 0
        ) {
          const merged = mergePreferences(serverPrefs || {}, localPreferences || {});
          setPreferences(merged);

          // Upsert merged preferences back to DB in the background
          if (isSupabaseConfigured()) {
            dbService.upsertUserPreferences(userId, merged)
              .catch((e) => console.error("Upsert merged prefs error", e));
          }

          // Clear local preferences after successful merge
          localStorage.removeItem(CACHE_KEYS.LOCAL_PREFS);
          setLocalPreferences({});

        } else if (serverPrefs) {
          // Set server preferences if no merge is needed
          setPreferences(serverPrefs);
        }
      }

      // SAVED ARTICLES
      setSavedArticles(savedArticlesResp?.data ?? []);

      // INTERACTIONS
      setArticleInteractions(interactionsResp?.data ?? []);

      // Set up realtime listeners for this user
      subscribeToRealtime(userId);
    } catch (error) {
      console.error("Unexpected error in fetchUserData:", error);
      toast.error("Error loading user data. Please try again.");
    } finally {
      setLoading(false);
    }
  };


  /** ---------------------------
   * Utility: mergePreferences - combines server and guest preferences upon login.
   * - Categories are unioned.
   * - Other simple properties (theme, language) prefer server if present, otherwise use guest.
   * --------------------------- */
  const mergePreferences = (serverPrefs = {}, guestPrefs = {}) => {
    const merged = { ...serverPrefs, ...guestPrefs };

    // Merge categories with uniqueness preserved
    const serverCats = Array.isArray(serverPrefs.categories) ? serverPrefs.categories : [];
    const guestCats = Array.isArray(guestPrefs.categories) ? guestPrefs.categories : [];
    merged.categories = Array.from(new Set([...(serverCats || []), ...(guestCats || [])]));

    // Merge notifications - deep merge preserving server values unless absent
    merged.notifications = {
      ...(serverPrefs.notifications ?? {}),
      ...(guestPrefs.notifications ?? {})
    };

    // Handle theme and language fallback
    merged.theme = serverPrefs.theme ?? guestPrefs.theme ?? merged.theme ?? 'light';
    merged.language = serverPrefs.language ?? guestPrefs.language ?? merged.language ?? 'en';

    return merged;
  };

  /** ---------------------------
   * resetUserData: Clears all user-specific state on sign-out.
   * --------------------------- */
  const resetUserData = () => {
    setProfile(null);
    setPreferences({
      categories: [],
      // Reset to default notification structure
      notifications: {
        dailySummary: { email: true, push: false },
        videoAlerts: { email: false, push: true },
        topicsFollowed: { email: true, push: true },
        breakingNews: { email: true, push: true },
        weeklyDigest: { email: true, push: false },
        savedItems: { email: false, push: true }
      },
      theme: 'light',
      language: 'en'
    });
    setSavedArticles([]);
    setArticleInteractions([]);
    cleanupRealtimeChannels(); // Stop listening for realtime updates
  };

  /** ---------------------------
   * Authentication flows (signIn, signOut)
   * --------------------------- */
  /**
   * Signs in a user using email and password (no email confirmation/OTP).
   */
  const signIn = async (email, password) => {
    try {
      if (!isSupabaseConfigured()) {
        // Mock success in demo mode
        setUser({ id: 'demo-user', email, email_confirmed_at: new Date().toISOString() });
        setProfile({ id: 'demo-user', email, full_name: 'Demo User', username: 'demo' });
        toast.success('Welcome back! (Demo mode)');
        return { success: true };
      }

      // Use Supabase built-in method for email/password login
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) {
        console.error('signIn error', error);
        throw error;
      }

      toast.success('Welcome back!');
      return { success: true };
    } catch (error) {
      console.error('signIn caught error', error);

      // Map common errors to user-friendly messages
      const errMsg = (error?.message ?? '').includes('Invalid login credentials')
        ? 'Invalid email or password. Please check your credentials and try again.'
        : (error?.message ?? '').includes('Failed to fetch')
          ? 'Unable to connect to authentication service. Please check your internet connection.'
          : (error?.message ?? String(error));

      // Show toast for user-facing errors
      if (errMsg) {
        toast.error(errMsg);
      }

      return { success: false, error: errMsg };
    }
  };

  /**
   * Signs out the current user.
   */
  const signOut = async () => {
    try {
      if (!isSupabaseConfigured()) {
        // Mock sign out in demo mode
        setUser(null);
        resetUserData();
        toast.success('Signed out successfully! (Demo mode)');
        return { success: true };
      }

      const { error } = await supabase.auth.signOut();
      if (error) throw error;

      resetUserData(); // Clear all user-related state
      setUser(null);
      toast.success('Signed out successfully');
      return { success: true };
    } catch (error) {
      console.error('signOut error', error);
      toast.error(error.message ?? 'Failed to sign out');
      return { success: false, error: error.message ?? String(error) };
    }
  };

  /** ---------------------------
   * Profile update
   * --------------------------- */
  /**
   * Updates the user's profile data in the database.
   */
  const updateProfile = async (updates) => {
    if (!user) return { success: false, error: 'No user logged in' };

    try {
      if (!isSupabaseConfigured()) {
        // Mock update in demo mode
        setProfile(prev => ({ ...prev, ...updates }));
        toast.success('Profile updated successfully! (Demo mode)');
        return { success: true };
      }

      const userId = user.id ?? user?.sub;
      const { data: updatedProfile, error } = await dbService.updateProfile(userId, updates);
      if (error) throw error;

      if (updatedProfile) {
        setProfile(updatedProfile);
      } else {
        // Re-fetch profile to be safe, especially after update with no return data
        const { data: profileData, error: pErr } = await dbService.getProfile(userId);
        if (!pErr) setProfile(profileData ?? null);
      }

      toast.success('Profile updated successfully');
      return { success: true };
    } catch (error) {
      console.error('updateProfile caught error', error);
      toast.error('Error updating profile');
      return { success: false, error: error.message ?? String(error) };
    }
  };

  /** ---------------------------
   * Preferences management
   * --------------------------- */
  /**
   * Updates user preferences (categories, theme, etc.) optimistically in the UI
   * and asynchronously syncs to the server for logged-in users.
   */
  const updatePreferences = async (newPreferences) => {
    // Merge new updates with current state
    const normalized = {
      ...(user ? preferences : localPreferences),
      ...newPreferences
    };

    // Optimistic update: set UI state immediately (localPreferences for guest, preferences for user)
    if (user) {
      setPreferences(normalized);
    } else {
      setLocalPreferences(normalized);
    }

    toast.success(user ? 'Preferences applied (syncing)...' : 'Preferences saved locally!');

    // Background sync to server
    if (!user) {
      // Local mode: persistence handled by useEffect
      return { success: true };
    }

    try {
      const userId = user.id ?? user?.sub;
      const resp = await dbService.upsertUserPreferences(userId, normalized);
      if (resp?.error) {
        console.error('Error syncing preferences to DB', resp.error);
        toast.error('Failed to sync preferences to server. Saved locally for now.');
        return { success: false, error: resp.error };
      }

      // Ensure canonical state is the final source of truth from sync
      setPreferences(normalized);
      toast.success('Preferences synced successfully!');
      return { success: true };
    } catch (error) {
      console.error('updatePreferences caught error', error);
      toast.error('Failed to sync preferences with server');
      return { success: false, error: error.message ?? String(error) };
    }
  };

  /** ---------------------------
   * Save / Unsave article flows
   * --------------------------- */
  /**
   * Saves an article to the user's list in the database.
   */
  const saveArticle = async (article) => {
    try {
      if (!user) {
        toast.error("Please sign in to save articles");
        return { success: false };
      }

      const userId = user.id ?? user?.sub;

      // Prepare payload, normalizing various field names from API/local sources
      const payload = {
        user_id: userId,
        article_url: article.url || article.id,
        title: article.title || "Untitled",
        description: article.description || article.excerpt || null,
        source_name: article.source?.name || article.source_name || "Unknown Source",
        image_url: article.urlToImage || article.image || null,
        published_at: article.publishedAt || new Date().toISOString(),
        category: article.category || null,
        saved_at: new Date().toISOString(),
      };

      // Insert into Supabase
      const { data, error } = await supabase
        .from("saved_articles")
        .insert([payload])
        .select("*");

      if (error) throw error;

      // Optimistic state update: add the new item immediately
      if (data && data.length > 0) {
        setSavedArticles((prev) => [data[0], ...prev]);
        toast.success("✅ Article saved!");
        return { success: true, data: data[0] };
      }

      return { success: false, message: "No rows returned after insert" };
    } catch (err) {
      console.error("🔥 saveArticle error:", err);
      toast.error("Failed to save article: " + err.message);
      return { success: false, error: err };
    }
  };

  /**
   * Removes a saved article from the user's list.
   */
  const unsaveArticle = async (articleUrl) => {
    if (!user) {
      toast.error('Please sign in to remove saved articles');
      return { success: false };
    }

    try {
      if (!isSupabaseConfigured()) {
        // Mock delete in demo mode
        setSavedArticles(prev => prev.filter(a => a.article_url !== articleUrl));
        toast.success('Article removed from saved items! (Demo mode)');
        return { success: true };
      }

      const userId = user.id ?? user?.sub;

      // Delete from Supabase
      const { error } = await supabase
        .from('saved_articles')
        .delete()
        .eq('user_id', userId)
        .eq('article_url', articleUrl);

      if (error) throw error;

      // Optimistic state update: remove the item instantly
      setSavedArticles(prev => prev.filter(a => a.article_url !== articleUrl));

      toast.success('Article removed from saved items');
      return { success: true };
    } catch (error) {
      console.error('unsaveArticle caught error', error);
      return { success: false, error: error.message ?? String(error) };
    }
  };

  /** ---------------------------
   * Interactions (like/dislike/read/share)
   * --------------------------- */
  /**
   * Adds an article interaction (e.g., 'like', 'read') to the database.
   */
  const addInteraction = async (articleUrl, interactionType) => {
    if (!user) return { success: false };

    try {
      if (!isSupabaseConfigured()) {
        // Mock interaction for demo mode
        const interaction = {
          id: Date.now().toString(),
          user_id: user.id,
          article_url: articleUrl,
          interaction_type: interactionType,
          created_at: new Date().toISOString()
        };
        // Ensure only one of a kind exists (e.g., only one 'like' per article)
        setArticleInteractions(prev => [
          ...prev.filter(i => !(i.article_url === articleUrl && i.interaction_type === interactionType)),
          interaction
        ]);
        return { success: true };
      }

      const userId = user.id ?? user?.sub;
      const { error } = await dbService.addInteraction(userId, articleUrl, interactionType);
      if (error) throw error;
      return { success: true };
    } catch (error) {
      console.error('addInteraction error', error);
      return { success: false, error: error.message ?? String(error) };
    }
  };

  /**
   * Removes a specific article interaction.
   */
  const removeInteraction = async (articleUrl, interactionType) => {
    if (!user) return { success: false };

    try {
      if (!isSupabaseConfigured()) {
        // Mock removal for demo mode
        setArticleInteractions(prev =>
          prev.filter(i => !(i.article_url === articleUrl && i.interaction_type === interactionType))
        );
        return { success: true };
      }

      const userId = user.id ?? user?.sub;
      const { error } = await dbService.removeInteraction(userId, articleUrl, interactionType);
      if (error) throw error;
      return { success: true };
    } catch (error) {
      console.error('removeInteraction error', error);
      return { success: false, error: error.message ?? String(error) };
    }
  };

  /** ---------------------------
   * Helpers to check state
   * --------------------------- */
  const isArticleLiked = (articleUrl) => articleInteractions.some(i => i.article_url === articleUrl && i.interaction_type === 'like');
  const isArticleDisliked = (articleUrl) => articleInteractions.some(i => i.article_url === articleUrl && i.interaction_type === 'dislike');
  const isArticleRead = (articleUrl) => articleInteractions.some(i => i.article_url === articleUrl && i.interaction_type === 'read');
  const isArticleSaved = (articleUrl) => savedArticles.some(article => article.article_url === articleUrl);

  /** ---------------------------
   * Expose context value (memoized)
   * --------------------------- */
  const contextValue = useMemo(() => ({
    user,
    profile,
    // Provide localPrefs if user is guest and localPrefs are present, otherwise use defaults/server prefs
    preferences: user ? preferences : (Object.keys(localPreferences || {}).length ? localPreferences : preferences),
    localPreferences,
    savedArticles,
    articleInteractions,
    loading,
    signIn,
    signOut,
    updateProfile,
    updatePreferences,
    saveArticle,
    unsaveArticle,
    addInteraction,
    removeInteraction,
    isArticleLiked,
    isArticleDisliked,
    isArticleSaved,
    isArticleRead,
    fetchUserData,
    mergeLocalIntoPreferences: (serverPrefs) => mergePreferences(serverPrefs || {}, localPreferences || {})
  }), [
    user,
    profile,
    preferences,
    localPreferences,
    savedArticles,
    articleInteractions,
    loading
  ]);

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};