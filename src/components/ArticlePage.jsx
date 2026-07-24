import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  Heart,
  Bookmark,
  Share2,
  Sparkles,
  ExternalLink,
  User,
  ThumbsDown
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { socialShare } from '../lib/instagramShare';
import Navbar from './Navbar';
import Footer from './Footer';
import toast from 'react-hot-toast';

/**
 * ArticlePage component displays a single article, along with interactive features
 * like liking, saving, sharing, summarizing, and finding similar articles.
 */
const ArticlePage = () => {
  // Hooks for routing and state
  const { articleId } = useParams();
  const { state } = useLocation(); // To receive article data passed from the navigation
  const navigate = useNavigate();

  // Custom hook to access authentication state and article interaction functions
  const {
    user,
    saveArticle,
    unsaveArticle,
    addInteraction,
    removeInteraction,
    isArticleLiked,
    isArticleDisliked,
    isArticleSaved
  } = useAuth();

  // State variables for article data and features
  const [article, setArticle] = useState(null);
  const [summary, setSummary] = useState(null);
  const [isLoadingSummary, setIsLoadingSummary] = useState(false);
  const [showShareMenu, setShowShareMenu] = useState(false);

  // State for user interactions on the current article
  const [liked, setLiked] = useState(false);
  const [disliked, setDisliked] = useState(false);
  const [saved, setSaved] = useState(false);

  // State for similar articles fetched via API
  const [similar, setSimilar] = useState([]);


  /**
   * Effect to initialize article data from location state.
   * Redirects to home page if no article data is found.
   */
  useEffect(() => {
    if (state?.article) {
      setArticle(state.article);
      // Initialize interaction states based on current user's data
      setLiked(isArticleLiked(state.article.url));
      setDisliked(isArticleDisliked(state.article.url));
      setSaved(isArticleSaved(state.article.url));
    } else {
      toast.error("No article data found");
      navigate('/');
    }
  }, [state, navigate, isArticleLiked, isArticleDisliked, isArticleSaved]);

  /**
   * Effect for Implicit Feedback Tracking: Logs a 'read' interaction
   * if the user stays on the page for a specified duration (READ_THRESHOLD_MS).
   */
  useEffect(() => {
    let timerId = null;
    const READ_THRESHOLD_MS = 10000; // 10 seconds

    // Only track if user is logged in and article URL is valid
    if (user && article?.url) {
      // Set a timer to log interaction
      timerId = setTimeout(() => {
        addInteraction(article.url, 'read');
        console.log(`✅ Logged implicit 'read' for: ${article.title}`);
      }, READ_THRESHOLD_MS);
    }

    // Cleanup function to clear the timer on unmount or dependency change
    return () => {
      if (timerId) {
        clearTimeout(timerId);
      }
    };
  }, [user, article, addInteraction]);

  /**
   * Handles the 'Like' action, updating local state and user interactions.
   * Automatically removes 'dislike' if present.
   */
  const handleLike = async (e) => {
    e.stopPropagation();
    if (!user) return toast.error('Please sign in to like articles');

    const newLiked = !liked;
    setLiked(newLiked);
    setDisliked(false); // Unset dislike when liking

    if (newLiked) {
      await addInteraction(article.url, 'like');
      await removeInteraction(article.url, 'dislike'); // Remove any existing dislike
      toast.success('Added to liked articles');
    } else {
      await removeInteraction(article.url, 'like');
      toast.success('Removed from liked articles');
    }
  };

  /**
   * Handles the 'Dislike' action, updating local state and user interactions.
   * Automatically removes 'like' if present.
   */
  const handleDislike = async (e) => {
    e.stopPropagation();
    if (!user) return toast.error('Please sign in to dislike articles');

    const newDisliked = !disliked;
    setDisliked(newDisliked);
    setLiked(false); // Unset like when disliking

    if (newDisliked) {
      await addInteraction(article.url, 'dislike');
      await removeInteraction(article.url, 'like'); // Remove any existing like
      toast.success('Article disliked');
    } else {
      await removeInteraction(article.url, 'dislike');
      toast.success('Removed from disliked articles');
    }
  };

  /**
   * Handles the 'Save' action, toggling the article save status.
   */
  const handleSave = async (e) => {
    e.stopPropagation();
    if (!user) return toast.error('Please sign in to save articles');

    const newSaved = !saved;
    setSaved(newSaved);

    if (newSaved) {
      await saveArticle(article);
      toast.success("Article saved");
    } else {
      await unsaveArticle(article.url);
      toast.success("Removed from saved");
    }
  };

  /**
   * Fetches an AI summary for the article content using the Hugging Face API.
   */
  const handleSummarize = async () => {
    setIsLoadingSummary(true);
    try {
      const response = await fetch(
        "https://api-inference.huggingface.co/models/facebook/bart-large-cnn",
        {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${import.meta.env.VITE_HF_API_KEY}`,
            "Content-Type": "application/json",
          },
          // Send content or description for summarization
          body: JSON.stringify({
            inputs: article.content || article.description || ""
          }),
        }
      );

      if (!response.ok) throw new Error("Summarization failed");
      const result = await response.json();

      if (Array.isArray(result) && result[0]?.summary_text) {
        setSummary(result[0].summary_text);
        toast.success("Article summarized successfully!");
      } else {
        toast.error("Failed to generate summary");
      }
    } catch {
      toast.error("Summarization error");
    } finally {
      setIsLoadingSummary(false);
    }
  };

  /**
   * Handles sharing the article to a specified social media platform.
   * Also logs a 'share' interaction.
   */
  const handleShare = async (platform, e) => {
    e.stopPropagation();
    try {
      const result = await socialShare.shareArticle(platform, article, user?.id);
      if (result?.success) toast.success(result.message);
      else toast.error(result?.message || 'Failed to share');
    } catch {
      toast.error(`Failed to share on ${platform}`);
    }
    addInteraction(article.url, 'share');
    setShowShareMenu(false);
  };

  // Display loading state while article data is not available
  if (!article) {
    return (
      <div className="min-h-screen bg-white font-serif">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <p className="text-gray-600">Loading article...</p>
        </div>
      </div>
    );
  }

  // Main component render
  return (
    <div className="min-h-screen bg-white text-gray-900 font-serif relative overflow-visible">
      <Navbar />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-0 overflow-visible">
        
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors duration-200 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm">Back</span>
        </button>

        {/* Article Header and Image Section */}
        <div className="mb-6 relative"> 
          
          {/* Article Title */}
          <h1 className="text-3xl md:text-5xl font-bold text-gray-900 mb-2 leading-tight font-serif">
            {article.title}
          </h1>

          {/* Article Description/Excerpt */}
          <p className="text-lg text-gray-700 mb-6 leading-relaxed italic">
            {article.description || article.excerpt}
          </p>

          {/* Bylines and Date Info */}
          <div className="flex flex-col space-y-1 text-sm text-gray-600 mb-6 border-b border-gray-200 pb-4">
              {/* Byline */}
              <div className="flex items-center space-x-2">
                <User className="w-4 h-4 text-gray-500" />
                <span className="font-semibold text-gray-900">By {article.author || "The NewsSense Team"}</span>
              </div>
              {/* Source and Date */}
              <div className="flex items-center space-x-4">
                <span className="text-xs uppercase font-sans tracking-wider">{article.source?.name || "NewsSense"}</span>
                <span className="text-xs font-sans">Updated {new Date(article.publishedAt).toLocaleDateString()}</span>
              </div>
          </div>

          {/* Featured Image */}
          <img
            src={article.urlToImage || article.image || "/placeholder.jpg"}
            alt={article.title}
            className="w-full h-auto max-h-[500px] object-cover my-6"
          />

          {/* Action Row: Like, Dislike, Save, Summarize, Share */}
          <div className="flex items-center justify-between border-t border-b border-gray-300 py-3 relative overflow-visible my-6">
            <div className="flex items-center space-x-4 flex-wrap gap-2">
              
              {/* Like Button */}
              <button
                onClick={handleLike}
                className={`flex items-center space-x-2 px-3 py-1 text-sm border transition-colors duration-200 rounded-none ${
                  liked
                    ? 'bg-red-50 text-red-600 border-red-400'
                    : 'bg-white text-gray-700 border-gray-400 hover:bg-gray-100'
                }`}
              >
                <Heart className={`w-4 h-4 ${liked ? 'fill-current' : ''}`} />
                <span>{liked ? 'Liked' : 'Like'}</span>
              </button>

              {/* Dislike Button */}
              <button
                onClick={handleDislike}
                className={`flex items-center space-x-2 px-3 py-1 text-sm border transition-colors duration-200 rounded-none ${
                  disliked
                    ? 'bg-gray-200 text-gray-800 border-gray-500'
                    : 'bg-white text-gray-700 border-gray-400 hover:bg-gray-100'
                }`}
              >
                <ThumbsDown className={`w-4 h-4 ${disliked ? 'fill-current' : ''}`} />
                <span>{disliked ? 'Disliked' : 'Dislike'}</span>
              </button>

              {/* Save Button */}
              <button
                onClick={handleSave}
                className={`flex items-center space-x-2 px-3 py-1 text-sm border transition-colors duration-200 rounded-none ${
                  saved
                    ? 'bg-blue-50 text-blue-600 border-blue-400'
                    : 'bg-white text-gray-700 border-gray-400 hover:bg-gray-100'
                }`}
              >
                <Bookmark className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
                <span>{saved ? 'Saved' : 'Save'}</span>
              </button>
              
              {/* Summarize Button */}
              <button
                onClick={handleSummarize}
                disabled={isLoadingSummary}
                className="flex items-center space-x-2 px-3 py-1 text-sm border border-black text-black rounded-none hover:bg-black hover:text-white transition-colors duration-200 disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4" />
                <span>{isLoadingSummary ? 'Summarizing...' : 'Summarize'}</span>
              </button>
            </div>

            {/* Share Dropdown */}
            <div className="relative z-[9999]">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowShareMenu(!showShareMenu);
                }}
                className="flex items-center space-x-2 px-3 py-1 bg-white text-gray-700 border border-gray-400 rounded-none hover:bg-gray-100 transition-colors duration-200"
              >
                <Share2 className="w-4 h-4" />
                <span>Share</span>
              </button>

              {showShareMenu && (
                <div className="absolute right-0 top-12 bg-white border border-black rounded-none shadow-xl py-2 z-[9999] min-w-40">
                  {[
                    { name: 'Instagram', key: 'instagram' },
                    { name: 'Twitter', key: 'twitter' },
                    { name: 'Facebook', key: 'facebook' },
                    { name: 'LinkedIn', key: 'linkedin' },
                    { name: 'Reddit', key: 'reddit' },
                    { name: 'WhatsApp', key: 'whatsapp' }
                  ].map((platform) => (
                    <button
                      key={platform.key}
                      onClick={(e) => handleShare(platform.key, e)}
                      className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center space-x-2"
                    >
                      <span>{platform.name}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Article Content Section */}
        <div className="mb-6"> 
          <div className="prose max-w-none text-xl font-serif"> 
            {/* Split content by newlines and map to paragraphs */}
            {(article.content || article.description || "")
              .split('\n\n')
              .map((paragraph, index) => (
                <p key={index} className="mb-6 text-gray-900 leading-relaxed indent-8">
                  {paragraph}
                </p>
              ))}
          </div>

          {/* Link to Original Article */}
          <div className="mt-8 pt-6 border-t border-black">
            <a
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center space-x-2 text-black hover:text-gray-700 font-medium font-sans text-sm border border-black px-3 py-1"
            >
              <ExternalLink className="w-4 h-4" />
              <span>Read Original Article</span>
            </a>
          </div>
        </div>

        {/* Similar Articles Section */}
        {article && (
          <div className="bg-white border border-gray-300 p-6 md:p-8 mb-6 rounded-none">
            <div className="flex items-center space-x-2 mb-4 border-b border-gray-200 pb-2">
              <Sparkles className="w-5 h-5 text-black" />
              <h2 className="text-lg font-bold text-gray-900 font-sans uppercase">Similar Articles</h2>
            </div>
            {/* Button to trigger similarity search via a backend API endpoint */}
            <button
              onClick={async () => {
                try {
                  const response = await fetch('/api/tfidf', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ text: article.content || article.description || article.title })
                  });
                  const result = await response.json();
                  if (result.success) setSimilar(result.matches);
                  else toast.error('No similar articles found');
                } catch {
                  toast.error('Failed to fetch similar articles');
                }
              }}
              className="px-4 py-2 text-sm border border-black text-black rounded-none hover:bg-black hover:text-white transition-colors duration-200"
            >
              Find Similar Articles
            </button>

            {/* List of similar articles */}
            {similar?.length > 0 && (
              <ul className="mt-4 space-y-3">
                {similar.map((item) => (
                  <li
                    key={item.articleId}
                    onClick={() =>
                      navigate(`/article/${encodeURIComponent(item.articleId)}`)
                    }
                    className="cursor-pointer text-gray-700 hover:text-black font-serif border-b border-dotted border-gray-200 pb-1"
                  >
                    {item.title} ({(item.similarity * 100).toFixed(1)}%)
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}


        {/* AI Summary Display Section */}
        {summary && (
          <div className="bg-gray-50 border border-gray-300 p-6 md:p-8 rounded-none">
            <div className="flex items-center space-x-2 mb-4 border-b border-gray-200 pb-2">
              <Sparkles className="w-5 h-5 text-black" />
              <h2 className="text-lg font-bold text-gray-900 font-sans uppercase">AI Summary</h2>
            </div>
            <div className="bg-white border rounded-none p-4">
              <p className="text-gray-900 leading-relaxed font-serif">{summary}</p>
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default ArticlePage;