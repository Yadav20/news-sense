import React, { useState, useEffect, useMemo } from 'react';
import {
  RefreshCw,
  TrendingUp,
  Clock,
  Grid,
  List,
  Sparkles,
  ExternalLink,
  Heart,
  Share2,
} from 'lucide-react';
import Navbar from './Navbar';
import Footer from './Footer';
import LoadingSkeleton from './LoadingSkeleton';
import NewsCard from './NewsCard';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

/**
 * CategoryPage component fetches and displays news articles for a specific category.
 * It provides features like sorting, subcategory filtering, AI summarization,
 * and user interactions (like, dislike, save, share).
 *
 * @param {string} category - The news category slug (e.g., 'tech', 'politics').
 * @param {string} title - The display title for the page header.
 * @param {string} description - A brief description of the category.
 */
const CategoryPage = ({ category, title, description }) => {
  // State for fetched articles and UI status
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // State for filtering and presentation
  const [sortBy, setSortBy] = useState('latest'); // 'latest' or 'trending'
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'grid'
  const [activeSubCategory, setActiveSubCategory] = useState('All');

  // State for AI Summarization feature
  // Stores generated summaries keyed by article index
  const [summaries, setSummaries] = useState({});
  // Tracks loading state for individual summaries
  const [loadingSummary, setLoadingSummary] = useState({});

  // Auth context for handling user interactions
  const {
    saveArticle,
    unsaveArticle,
    addInteraction,
    removeInteraction,
    isArticleSaved,
    isArticleLiked,
    isArticleDisliked,
  } = useAuth();

  // --- Configuration Data for Filtering ---

  // Defines available subcategories per main category
  const categorySubCategories = {
    tech: ['All', 'AI', 'Software', 'Hardware', 'Gadgets', 'Internet'],
    environment: ['All', 'Climate', 'Sustainability', 'Conservation', 'Pollution', 'Wildlife'],
    science: ['All', 'Space', 'Biology', 'Physics', 'Chemistry', 'Research'],
    politics: ['All', 'Elections', 'Policy', 'Government', 'Legislation', 'Diplomacy'],
    international: ['All', 'Europe', 'Asia', 'Americas', 'Africa', 'Middle East'],
    entertainment: ['All', 'Movies', 'TV & Streaming', 'Music', 'Celebrity'],
  };

  // Maps subcategories to a list of keywords for filtering articles locally
  const categoryKeywords = {
    // ... (omitted for brevity, but detailed keywords are defined here)
    tech: {
      All: [],
      AI: ['ai', 'artificial intelligence', 'machine learning'],
      // ... more keywords
    },
    // ... other categories
  };

  // --- Data Fetching Logic ---

  /**
   * Fetches news articles for the current category from the NewsAPI.
   */
  const fetchNews = async () => {
    setLoading(true);
    try {
      let url = '';
      // NewsAPI uses 'general' for world/international news, so we map it
      const apiCategory = category === 'international' ? 'general' : category;
      url = `https://newsapi.org/v2/top-headlines?category=${apiCategory}&pageSize=25&language=en&apiKey=${import.meta.env.VITE_NEWS_API_KEY}`;
      
      const res = await fetch(url);
      const data = await res.json();
      setArticles(data.articles || []);
    } catch (err) {
      console.error('Error fetching articles:', err);
      toast.error('Failed to fetch articles.');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Effect to trigger article fetching whenever the category prop changes.
   */
  useEffect(() => {
    fetchNews();
  }, [category]);

  // --- Utility Functions ---

  /**
   * Formats the published date into a user-friendly string (e.g., '2h ago', 'Yesterday').
   */
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));

    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInHours < 48) return 'Yesterday';
    return date.toLocaleDateString();
  };

  /**
   * Calls the Hugging Face AI model to generate a summary for a given article.
   * Updates `summaries` state upon completion.
   */
  const handleSummarise = async (article, index) => {
    // Prevent summarization if content is missing
    const inputContent = article.description || article.content || article.title;
    if (!inputContent) {
      return setSummaries((prev) => ({ ...prev, [index]: 'Article content is too short to summarise.' }));
    }

    try {
      setLoadingSummary((prev) => ({ ...prev, [index]: true }));
      const response = await fetch(
        'https://api-inference.huggingface.co/models/facebook/bart-large-cnn',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${import.meta.env.VITE_HF_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            inputs: inputContent,
          }),
        }
      );
      const result = await response.json();
      
      // Check if a valid summary was returned
      if (result && Array.isArray(result) && result[0]?.summary_text) {
        setSummaries((prev) => ({ ...prev, [index]: result[0].summary_text }));
      } else {
        setSummaries((prev) => ({ ...prev, [index]: 'No summary available.' }));
      }
    } catch (err) {
      console.error(err);
      setSummaries((prev) => ({ ...prev, [index]: 'Failed to summarise.' }));
    } finally {
      setLoadingSummary((prev) => ({ ...prev, [index]: false }));
    }
  };

  // --- User Interaction Handlers ---

  /**
   * Toggles the saved status of an article.
   */
  const handleSave = async (article) => {
    const saved = isArticleSaved(article.url);
    if (saved) {
      await unsaveArticle(article.url);
      toast.success('Removed from saved');
    } else {
      await saveArticle(article);
      toast.success('Article saved');
    }
  };

  /**
   * Toggles the liked status of an article, ensuring 'dislike' is removed.
   */
  const handleLike = async (article) => {
    const liked = isArticleLiked(article.url);
    if (liked) {
      await removeInteraction(article.url, 'like');
      toast.success('Removed from liked articles');
    } else {
      await addInteraction(article.url, 'like');
      await removeInteraction(article.url, 'dislike'); // Remove dislike interaction
      toast.success('Added to liked articles');
    }
  };

  /**
   * Toggles the disliked status of an article, ensuring 'like' is removed.
   */
  const handleDislike = async (article) => {
    const disliked = isArticleDisliked(article.url);
    if (disliked) {
      await removeInteraction(article.url, 'dislike');
      toast.success('Removed from disliked articles');
    } else {
      await addInteraction(article.url, 'dislike');
      await removeInteraction(article.url, 'like'); // Remove like interaction
      toast.success('Article disliked');
    }
  };

  /**
   * Handles sharing the article link via a specified social media platform.
   * Also logs a 'share' interaction.
   */
  const handleShare = (article, platform) => {
    const url = encodeURIComponent(article.url);
    const text = encodeURIComponent(article.title);
    const shareUrls = {
      twitter: `https://twitter.com/intent/tweet?url=${url}&text=${text}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
      whatsapp: `https://wa.me/?text=${text} ${url}`,
      instagram: '',
    };

    if (platform === 'instagram') {
      toast.success('Link copied! Share on Instagram manually');
      navigator.clipboard.writeText(article.url);
    } else {
      window.open(shareUrls[platform], '_blank', 'width=600,height=400');
    }
    addInteraction(article.url, 'share');
  };

  // --- Filtering and Sorting Memoization ---

  /**
   * Memoized function to filter and sort articles based on user selection.
   * Re-runs only when articles, sortBy, activeSubCategory, or category changes.
   */
  const filteredArticles = useMemo(() => {
    let sorted = [...articles];

    // 1. Sorting logic
    if (sortBy === 'latest') sorted.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
    // 'Trending' is simulated with a random sort for this implementation
    else if (sortBy === 'trending') sorted.sort(() => Math.random() - 0.5);

    // 2. Subcategory Filtering logic
    const keywords = categoryKeywords[category][activeSubCategory] || [];
    if (activeSubCategory !== 'All' && keywords.length > 0) {
      sorted = sorted.filter((article) => {
        // Concatenate title, description, and content for keyword search
        const content = (article.title + ' ' + (article.description || '') + ' ' + (article.content || '')).toLowerCase();
        // Check if any keyword is present in the article content
        return keywords.some((k) => content.includes(k.toLowerCase()));
      });
    }

    return sorted;
  }, [articles, sortBy, activeSubCategory, category]);

  // --- Render Section ---

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Header and Controls */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            {/* Page Title and Description */}
            <div>
              <h1 className="text-3xl font-bold text-gray-900 capitalize">{title}</h1>
              <p className="text-gray-600 mt-2">{description}</p>
            </div>
            {/* Refresh Button */}
            <button
              onClick={fetchNews}
              disabled={loading}
              className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors duration-200 disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>

          {/* Subcategories Filter Buttons */}
          <div className="flex flex-wrap items-center gap-2 mt-2">
            {(categorySubCategories[category] || []).map((subCat) => (
              <button
                key={subCat}
                onClick={() => setActiveSubCategory(subCat)}
                className={`px-3 py-1 rounded-md text-sm font-medium transition-colors duration-200 ${
                  activeSubCategory === subCat
                    ? 'bg-purple-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                }`}
              >
                {subCat}
              </button>
            ))}
          </div>
        </div>

        {/* Articles Display Area */}
        {loading ? (
          // Display skeleton while loading
          <LoadingSkeleton count={9} />
        ) : filteredArticles.length === 0 ? (
          // Display message if no articles match the filter
          <div className="text-center py-12 text-gray-500">No articles found for this filter.</div>
        ) : (
          // Display filtered articles in either grid or list view
          <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' : 'space-y-6'}>
            {filteredArticles.map((article, idx) => (
              // Individual Article Card/Row
              <div key={article.url || idx} className={`bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow duration-300 overflow-hidden ${viewMode === 'list' ? 'p-6 flex space-x-4' : ''}`}>
                
                {/* List View Rendering (detailed row) */}
                {viewMode === 'list' ? (
                  <>
                    <img src={article.urlToImage || 'https://via.placeholder.com/300'} alt={article.title} className="w-24 h-24 object-cover rounded-lg flex-shrink-0"/>
                    <div className="flex-1 min-w-0">
                      {/* Article Info */}
                      <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2 cursor-pointer hover:text-purple-600">{article.title}</h3>
                      <p className="text-gray-600 text-sm mb-2 line-clamp-3">{article.description}</p>
                      <div className="flex justify-between items-center text-xs text-gray-500 mb-2">
                        <span>{article.source.name}</span>
                        <span>{formatDate(article.publishedAt)}</span>
                      </div>
                      
                      {/* Action Buttons (Read, Summarise, Save) */}
                      <div className="flex space-x-2 mb-2">
                        <button onClick={() => window.open(article.url, '_blank')} className="bg-purple-600 text-white px-3 py-1 rounded text-xs font-medium hover:bg-purple-700 transition-colors duration-200 flex items-center space-x-1">
                          <ExternalLink className="w-3 h-3"/>
                          <span>Read</span>
                        </button>
                        <button onClick={() => handleSummarise(article, idx)} className="bg-gray-100 text-gray-700 px-3 py-1 rounded text-xs font-medium hover:bg-gray-200 transition-colors duration-200">
                          {loadingSummary[idx] ? 'Summarising...' : 'Summarise'}
                        </button>
                        <button onClick={() => handleSave(article)} className="bg-gray-100 text-gray-700 px-3 py-1 rounded text-xs font-medium hover:bg-gray-200 transition-colors duration-200">
                          {isArticleSaved(article.url) ? 'Saved' : 'Save'}
                        </button>
                      </div>
                      
                      {/* AI Summary Display */}
                      {summaries[idx] && (
                        <p className="bg-gray-50 text-gray-700 text-sm p-2 rounded mb-2">{summaries[idx]}</p>
                      )}
                      
                      {/* Interaction Buttons (Like, Dislike/Flag, Share) */}
                      <div className="flex space-x-2">
                        <button onClick={() => handleLike(article)} className={`p-1 ${isArticleLiked(article.url) ? 'text-red-500' : 'text-gray-400 hover:text-red-500'}`}>
                          <Heart className="w-4 h-4"/>
                        </button>
                        {/* Note: Sparkles icon might be intended for 'Dislike' or 'Flag/Verify' based on the lack of ThumbsDown here */}
                        <button onClick={() => handleDislike(article)} className={`p-1 ${isArticleDisliked(article.url) ? 'text-blue-500' : 'text-gray-400 hover:text-blue-500'}`}>
                          <Sparkles className="w-4 h-4"/>
                        </button>
                        
                        {/* Share Dropdown */}
                        <div className="relative group">
                          <button className="text-gray-400 hover:text-gray-600 p-1">
                            <Share2 className="w-4 h-4"/>
                          </button>
                          <div className="absolute right-0 top-6 bg-white border border-gray-200 rounded-lg shadow-lg py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 min-w-32 z-10">
                            <button onClick={() => handleShare(article, 'twitter')} className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Twitter</button>
                            <button onClick={() => handleShare(article, 'facebook')} className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Facebook</button>
                            <button onClick={() => handleShare(article, 'whatsapp')} className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">WhatsApp</button>
                            <button onClick={() => handleShare(article, 'instagram')} className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Instagram</button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  // Grid View Rendering (uses external NewsCard component)
                  <NewsCard article={{
                    ...article,
                    author: article.source.name,
                    timestamp: formatDate(article.publishedAt),
                    image: article.urlToImage,
                    excerpt: article.description,
                  }} size="medium" />
                )}
              </div>
            ))}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default CategoryPage;

