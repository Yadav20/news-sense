import React, { useState, useEffect, useMemo } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Grid,
  List,
  Layout,
  Zap,
  Sun,
  Moon,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar"; 
import Footer from "../components/Footer";
import NewsCard from "../components/NewsCard";
import PersonalizationModal from "../components/PersonalizationModal";
import {
  featuredArticle as dummyFeatured,
  trendingNews as dummyTrending,
  categoryNews as dummyCategories,
} from "../data/dummyData";
import toast from "react-hot-toast";

/**
 * Home component serves as the main application dashboard, featuring:
 * 1. Theme and View Mode persistence (for logged-in and guest users).
 * 2. News API fetching for various categories.
 * 3. Personalized article recommendations via a backend TF-IDF service.
 * 4. NYT-style high-contrast layout.
 */
const Home = () => {
  const navigate = useNavigate();
  // Access user session, preferences, and update functions
  const { user, preferences, updatePreferences } = useAuth();

  // --- UI State ---
  const [showPersonalizationModal, setShowPersonalizationModal] = useState(false);
  const [viewMode, setViewMode] = useState(preferences?.viewMode || "grid"); 
  const [isDarkMode, setIsDarkMode] = useState(preferences?.theme === "dark"); 

  // --- Data State ---
  const [featuredArticle, setFeaturedArticle] = useState(dummyFeatured);
  const [trendingNews, setTrendingNews] = useState(dummyTrending);
  const [categoryNews, setCategoryNews] = useState(dummyCategories);
  const [loading, setLoading] = useState(false);
  const [recommendedArticles, setRecommendedArticles] = useState([]);
  const [guestPreferences, setGuestPreferences] = useState({}); // Local state cache for guest preferences

  /**
   * Effect to fetch personalized or general article recommendations from the backend.
   * Runs whenever the user status changes.
   */
  useEffect(() => {
    const fetchRecommended = async () => {
      const userId = user?.id;
      // Determine the correct API endpoint
      let url = "http://localhost:3001/api/tfidf"; // Generic TF-IDF for guests
      if (userId) {
        url = `http://localhost:3001/api/recommend/${userId}`; // Personalized endpoint for users
      }
        
      try {
        const res = await fetch(url);
        if (!res.ok) throw new Error("Failed to fetch recommendations");
        const data = await res.json();
        
        // Both endpoints return recommendations inside data.recommendations
        setRecommendedArticles(data.recommendations || []);
      } catch (err) {
        console.error("Recommendation fetch error:", err);
      }
    };

    fetchRecommended();
  }, [user]); 

  /**
   * Effect to sync UI states (view mode, theme) with user preferences upon load.
   * Prioritizes authenticated user preferences, falls back to guest preferences.
   */
  useEffect(() => {
    if (user) {
      if (preferences) {
        setViewMode(preferences.viewMode || "grid"); 
        setIsDarkMode(preferences.theme === "dark");
      }
    } else {
      // Load guest preferences from localStorage
      const stored = localStorage.getItem("guestPreferences");
      if (stored) {
        const parsed = JSON.parse(stored);
        setGuestPreferences(parsed);
        setViewMode(parsed.viewMode || "grid"); 
        setIsDarkMode(parsed.theme === "dark");
      }
    }
  }, [user, preferences]); 

  // Determine which preference object is the source of truth currently
  const currentPreferences = user ? preferences : guestPreferences;
  const isPersonalized = currentPreferences?.categories?.length > 0;

  // Mapping to normalize preference categories (e.g., "AI & Machine Learning") to API keys ("tech")
  const categoryKeyMap = {
    Technology: "tech",
    Science: "science",
    // ... (other categories)
    "AI & Machine Learning": "tech",
    "Climate Change": "environment",
  };

  // Mapping to display friendly category labels
  const categoryLabelMap = {
    tech: "Technology",
    science: "Science",
    // ... (other categories)
  };

  /**
   * Helper function to normalize raw articles from NewsAPI into the application's internal structure.
   */
  const normalizeArticles = (articles, category) => {
    return articles.map((a) => ({
      id: a.url,
      title: a.title,
      excerpt: a.description || a.content || "",
      image: a.urlToImage || "/placeholder.jpg",
      author: a.author || a.source?.name || "Unknown",
      timestamp: a.publishedAt || null,
      category: category || "General",
      url: a.url,
      source: { name: a.source?.name || "NewsAPI" },
      content: a.content || "",
    }));
  };

  /**
   * Helper function to fetch top headlines from NewsAPI for a given category.
   */
  const fetchFromNewsAPI = async (category = null) => {
    let url = `https://newsapi.org/v2/top-headlines?country=us&apiKey=${
      import.meta.env.VITE_NEWS_API_KEY
    }`;
    if (category) url += `&category=${category}`;
    try {
      const res = await fetch(url);
      const data = await res.json();
      return normalizeArticles(data.articles || [], category);
    } catch (e) {
      console.error("NewsAPI error:", e);
      return [];
    }
  };

  /**
   * Effect to load all initial news data on component mount.
   * Uses Promise.all to fetch data concurrently.
   */
  useEffect(() => {
    const loadNews = async () => {
      setLoading(true);
      try {
        const [general, tech, politics, sports, science, entertainment] =
          await Promise.all([
            fetchFromNewsAPI(), // General/Featured
            fetchFromNewsAPI("technology"),
            fetchFromNewsAPI("politics"),
            fetchFromNewsAPI("sports"),
            fetchFromNewsAPI("science"),
            fetchFromNewsAPI("entertainment"),
          ]);

        // Set featured and trending from general headlines
        if (general.length > 0) {
          setFeaturedArticle(general[0]);
          setTrendingNews(general.slice(1, 15));
        }

        // Set category specific news, falling back to dummy data on failure
        setCategoryNews({
          tech: tech.length > 0 ? tech : dummyCategories.tech,
          politics: politics.length > 0 ? politics : dummyCategories.politics,
          sports: sports.length > 0 ? sports : dummyCategories.sports,
          science: science.length > 0 ? science : dummyCategories.science,
          environment:
            science.length > 0 ? science : dummyCategories.environment,
          entertainment:
            entertainment.length > 0
              ? entertainment
              : dummyCategories.entertainment,
        });
      } catch (err) {
        console.error("Error fetching news:", err);
      } finally {
        setLoading(false);
      }
    };
    loadNews();
  }, []);

  /**
   * Memoized function to reorder category sections based on user preferences.
   */
  const orderedCategories = useMemo(() => {
    const categories = Object.keys(categoryNews);
    if (!isPersonalized) return categories; // Return default order if no preferences

    // 1. Map user-preferred categories to their API keys
    const preferredKeys = currentPreferences.categories
      .map((c) => categoryKeyMap[c] || c.toLowerCase())
      .filter((c) => categories.includes(c)); // Only include keys present in categoryNews

    // 2. Place preferred categories first, followed by remaining categories
    return [
      ...preferredKeys,
      ...categories.filter((c) => !preferredKeys.includes(c)),
    ];
  }, [currentPreferences, categoryNews]);

  /**
   * Handles changing the article display view mode (list, grid, compact).
   * Persists the setting to AuthContext (server) or localStorage (guest).
   */
  const handleViewModeChange = async (mode) => {
    setViewMode(mode);
    if (user) {
      const newPreferences = { ...preferences, viewMode: mode };
      await updatePreferences(newPreferences);
      toast.success(`Switched to ${mode} view`);
    } else {
      const newGuestPreferences = { ...guestPreferences, viewMode: mode };
      localStorage.setItem("guestPreferences", JSON.stringify(newGuestPreferences));
      setGuestPreferences(newGuestPreferences);
      toast.success(`Switched to ${mode} view`);
    }
  };

  /**
   * Handles toggling between light and dark themes.
   * Persists the setting to AuthContext (server) or localStorage (guest).
   */
  const handleThemeToggle = async () => {
    const newTheme = isDarkMode ? "light" : "dark";
    setIsDarkMode(!isDarkMode);
    if (user) {
      const newPreferences = { ...preferences, theme: newTheme };
      await updatePreferences(newPreferences);
      toast.success(`Switched to ${newTheme} mode`);
    } else {
      const newGuestPreferences = { ...guestPreferences, theme: newTheme };
      localStorage.setItem("guestPreferences", JSON.stringify(newGuestPreferences));
      setGuestPreferences(newGuestPreferences);
      toast.success(`Switched to ${newTheme} mode`);
    }
  };
  
  /**
   * Handles closing the personalization modal, ensuring local state is refreshed from storage.
   */
  const handleModalClose = () => {
    if (!user) {
      const stored = localStorage.getItem("guestPreferences");
      // Refresh guest preferences to pick up any changes saved by the modal
      if (stored) {
        setGuestPreferences(JSON.parse(stored));
      }
    }
    setShowPersonalizationModal(false);
  };

  return (
    // Main container uses dynamic theme classes
    <div
      className={`min-h-screen font-serif ${
        isDarkMode ? "bg-gray-900 text-white" : "bg-white text-gray-900"
      }`}
    >
      <Navbar>
      </Navbar>

      {/* Primary Masthead/Logo Area (NYT Style) */}
      <div className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 border-t ${isDarkMode ? "border-white border-b-2" : "border-black border-b"}`}>
        <div className="flex justify-between items-start text-xs font-sans uppercase">
          {/* Date */}
          <span className="text-gray-600">Saturday, November 1, 2025</span>
          {/* Main Logo/Masthead Title */}
          <h1 
            className="text-center text-5xl font-bold tracking-tight -my-1 mx-auto"
            style={{ fontFamily: 'serif' }} 
          >
            NewsSense
          </h1>
          {/* Theme Toggle Button */}
          <div className="text-right">
            <button
              onClick={handleThemeToggle}
              className={`p-1 rounded-sm border hover:bg-gray-100 ${isDarkMode ? "border-gray-700 text-gray-400 bg-gray-800 hover:bg-gray-700" : "border-gray-400 text-gray-600 bg-white"}`}
            >
              {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>
      
      {/* Secondary Nav/Header: Personalization and View Mode Controls */}
      <div
        className={`border-b sticky top-0 z-40 ${
          isDarkMode ? "bg-gray-800 border-gray-700" : "bg-white border-black"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between">
          
          {/* Personalization Button and Status */}
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setShowPersonalizationModal(true)}
              className={`flex items-center space-x-2 px-3 py-1 text-xs rounded-sm transition-colors duration-200 border ${
                isPersonalized
                  ? isDarkMode 
                    ? "bg-white text-gray-900 border-white" 
                    : "bg-black text-white border-black"
                  : isDarkMode 
                    ? "bg-gray-700 text-gray-100 border-gray-600 hover:bg-gray-600" 
                    : "bg-white text-gray-900 border-gray-400 hover:bg-gray-100"
              }`}
            >
              <Zap className="w-3 h-3" />
              <span>
                {isPersonalized ? "PERSONALIZED" : "PERSONALIZE"}
              </span>
            </button>
            {isPersonalized && (
              <span className="text-sm text-gray-500 font-sans">
                Based on {currentPreferences.categories.length} interests
              </span>
            )}
          </div>
          
          {/* View Mode Controls (List, Grid, Compact) */}
          <div className="flex items-center space-x-2">
            <div className={`flex space-x-0 rounded-sm ${isDarkMode ? "bg-gray-700 border border-gray-600" : "bg-white border border-gray-300"}`}>
              <button
                onClick={() => handleViewModeChange("list")}
                className={`px-3 py-1 border-r text-xs font-medium ${
                  isDarkMode ? "border-gray-600" : "border-gray-300"
                } ${
                  viewMode === "list"
                    ? isDarkMode ? "bg-gray-600 text-white" : "bg-gray-200 text-gray-900"
                    : isDarkMode ? "text-gray-300 hover:bg-gray-600" : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                <List className="w-3 h-3 inline mr-1" /> List
              </button>
              <button
                onClick={() => handleViewModeChange("grid")}
                className={`px-3 py-1 border-r text-xs font-medium ${
                  isDarkMode ? "border-gray-600" : "border-gray-300"
                } ${
                  viewMode === "grid"
                    ? isDarkMode ? "bg-gray-600 text-white" : "bg-gray-200 text-gray-900"
                    : isDarkMode ? "text-gray-300 hover:bg-gray-600" : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                <Grid className="w-3 h-3 inline mr-1" /> Grid
              </button>
              <button
                onClick={() => handleViewModeChange("compact")}
                className={`px-3 py-1 text-xs font-medium ${
                  viewMode === "compact"
                    ? isDarkMode ? "bg-gray-600 text-white" : "bg-gray-200 text-gray-900"
                    : isDarkMode ? "text-gray-300 hover:bg-gray-600" : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                <Layout className="w-3 h-3 inline mr-1" /> Compact
              </button>
            </div>
          </div>
        </div>
      </div>
      
      {/* --- Main Content Sections --- */}
      
      {/* Featured Article (Hero) Section */}
      <section className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 ${isDarkMode ? "border-b border-gray-700" : "border-b border-gray-200"}`}>
        {loading ? (
          <p className="text-gray-500">Loading featured article...</p>
        ) : (
          <NewsCard 
            article={featuredArticle} 
            size="hero" 
            viewMode={viewMode} 
            // Note: Hero size ignores viewMode grid/list/compact
          />
        )}
      </section>

      {/* Trending Today Slideshow Section */}
      <section className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 ${isDarkMode ? "border-b border-gray-700" : "border-b border-gray-200"}`}>
        <div className="flex justify-between items-center mb-6">
          <h2 className={`text-xl font-bold uppercase tracking-wider pb-1 ${isDarkMode ? "border-b-2 border-white" : "border-b-2 border-black"}`}>Trending Today</h2>
          <div className="flex space-x-2">
            <button className={`p-2 rounded-full border hover:bg-gray-100 ${isDarkMode ? "border-gray-700 text-gray-400 bg-gray-800 hover:bg-gray-700" : "border-gray-400 text-gray-600 bg-white"}`}>
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button className={`p-2 rounded-full border hover:bg-gray-100 ${isDarkMode ? "border-gray-700 text-gray-400 bg-gray-800 hover:bg-gray-700" : "border-gray-400 text-gray-600 bg-white"}`}>
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
        {/* Horizontal scroll container for trending news cards */}
        <div className="flex space-x-6 overflow-x-auto pb-4">
          {trendingNews.map((article, idx) => (
            <div key={idx} className="flex-none w-80">
              <NewsCard article={article} size="medium" viewMode={viewMode} />
            </div>
          ))}
        </div>
      </section>
      
      {/* Recommended Articles Section (Visible only if recommendations are fetched) */}
      {recommendedArticles.length > 0 && (
        <section 
          className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 ${isDarkMode ? "border-b border-gray-700" : "border-b border-gray-200"}`}
        >
          <div className="flex justify-between items-center mb-6">
            <h2 className={`text-xl font-bold uppercase tracking-wider pb-1 ${isDarkMode ? "border-b-2 border-white" : "border-b-2 border-black"}`}>
              Recommended For You
            </h2>
            <div className="flex space-x-2">
              <button className={`p-2 rounded-full border hover:bg-gray-100 ${isDarkMode ? "border-gray-700 text-gray-400 bg-gray-800 hover:bg-gray-700" : "border-gray-400 text-gray-600 bg-white"}`}>
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button className={`p-2 rounded-full border hover:bg-gray-100 ${isDarkMode ? "border-gray-700 text-gray-400 bg-gray-800 hover:bg-gray-700" : "border-gray-400 text-gray-600 bg-white"}`}>
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
          {/* Horizontal scroll container for recommended news cards */}
          <div className="flex space-x-6 overflow-x-auto pb-4">
            {recommendedArticles.map((article, idx) => (
              <div key={idx} className="flex-none w-80">
                {/* Normalize article data structure from the backend recommendation payload */}
                <NewsCard
                  article={{
                    id: article.url || idx,
                    title: article.title,
                    excerpt: article.description || article.content || "",
                    image: article.url_to_image || "/placeholder.jpg",
                    author: article.source_name || "Unknown",
                    timestamp: article.published_at,
                    category: article.category || "General",
                    url: article.url,
                    content: article.content || "",
                  }}
                  size="medium" 
                  viewMode={viewMode}
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Category Sections (Dynamically ordered by personalization) */}
      {orderedCategories.map((categoryKey) => (
        <section
          key={categoryKey}
          className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 ${isDarkMode ? "border-b border-gray-700" : "border-b border-gray-200"}`}
        >
          <h2 className={`text-xl font-bold uppercase mb-6 tracking-wider pb-1 ${isDarkMode ? "border-b-2 border-white" : "border-b-2 border-black"}`}>
            {categoryLabelMap[categoryKey] || categoryKey}
          </h2>
          {/* Grid or List layout based on viewMode state */}
          <div
            className={
              viewMode === "grid"
                ? "grid grid-cols-1 md:grid-cols-2 gap-6"
                : "space-y-4"
            }
          >
            {categoryNews[categoryKey]?.map((article, idx) => (
              <NewsCard
                key={idx}
                article={article}
                size={viewMode === "compact" ? "small" : "large"}
                viewMode={viewMode}
              />
            ))}
          </div>
        </section>
      ))}
      
      <Footer />
      {/* Personalization Modal */}
      <PersonalizationModal
        isOpen={showPersonalizationModal}
        onClose={handleModalClose}
      />
    </div>
  );
};

export default Home;