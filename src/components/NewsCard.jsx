import React from "react";
import {
  Clock,
  User,
  Heart,
  ThumbsDown,
  Bookmark,
  Share2,
  ExternalLink,
  Sparkles, 
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { socialShare } from "../lib/instagramShare";
import toast from "react-hot-toast";

/**
 * NewsCard component displays a single article item in various formats (small, medium, large, hero).
 * It includes interactive elements for user engagement (like, dislike, save, share).
 * * @param {object} article - The news article data object.
 * @param {string} [size="medium"] - Controls the card's visual size and layout ('small', 'medium', 'large', 'hero').
 * @param {string} [className=""] - Additional custom Tailwind CSS classes.
 * @param {boolean} [showActions=true] - Flag to show/hide the interaction buttons section.
 */
const NewsCard = ({
  article,
  size = "medium",
  className = "",
  showActions = true,
}) => {
  const navigate = useNavigate();

  // Custom hook to access authentication status and interaction handlers
  const {
    user,
    saveArticle,
    unsaveArticle,
    addInteraction,
    removeInteraction,
    isArticleLiked,
    isArticleDisliked,
    isArticleSaved,
  } = useAuth();

  // Destructure and compute key article properties
  const { title, excerpt, author, timestamp, category, readTime } = article;

  const articleId = article.url || article.id;
  
  // Determine current user interaction status using context functions
  const liked = isArticleLiked(articleId);
  const disliked = isArticleDisliked(articleId);
  const saved = isArticleSaved(article.url);
  
  // Local UI state
  const [showShareMenu, setShowShareMenu] = React.useState(false);

  // --- Interaction Handlers ---

  /**
   * Toggles the 'Like' status and removes 'Dislike' if present.
   */
  const handleLike = (e) => {
    e.stopPropagation();
    if (!user) return toast.error('Please sign in to like articles'); // Auth check
    
    if (liked) {
      removeInteraction(articleId, "like");
      toast.success("Removed from liked articles");
    } else {
      addInteraction(articleId, "like");
      removeInteraction(articleId, "dislike"); // Ensure mutual exclusivity
      toast.success("Added to liked articles");
    }
  };

  /**
   * Toggles the 'Dislike' status and removes 'Like' if present.
   */
  const handleDislike = (e) => {
    e.stopPropagation();
    if (!user) return toast.error('Please sign in to dislike articles'); // Auth check

    if (disliked) {
      removeInteraction(articleId, "dislike");
      toast.success("Removed from disliked articles");
    } else {
      addInteraction(articleId, "dislike");
      removeInteraction(articleId, "like"); // Ensure mutual exclusivity
      toast.success("Article disliked");
    }
  };

  /**
   * Toggles the 'Save' status of the article.
   */
  const handleSave = (e) => {
    e.stopPropagation();
    if (!user) return toast.error('Please sign in to save articles'); // Auth check

    if (saved) {
      unsaveArticle(article.url);
      toast.success("Removed from saved articles");
    } else {
      saveArticle(article);
      toast.success("Article saved");
    }
  };

  /**
   * Shares the article link via the specified platform and logs the interaction.
   */
  const handleShare = async (platform) => {
    try {
      const result = await socialShare.shareArticle(platform, article, user?.id);
      if (result?.success) toast.success(result.message);
      else toast.error(result?.message || "Failed to share");
    } catch (error) {
      console.error(error);
      toast.error(`Failed to share on ${platform}`);
    }
    setShowShareMenu(false);
  };

  /**
   * Opens the original article link in a new tab.
   */
  const handleReadOriginal = (e) => {
    e.stopPropagation();
    if (article.originalUrl || article.url) {
      window.open(article.originalUrl || article.url, "_blank");
    } else {
      toast.error("Original link not available");
    }
  };

  /**
   * Navigates to the dedicated Article Page for detailed reading.
   * This is the default click action for the whole card.
   */
  const handleReadMore = (e) => {
    e.stopPropagation();
    // Pass the article object via state to avoid refetching on the ArticlePage
    navigate(`/article/${encodeURIComponent(articleId)}`, { state: { article } });
  };

  /**
   * Navigates to a page/route designed for summarization requests.
   */
  const handleSummarise = (e) => {
    e.stopPropagation();
    if (article.url) navigate(`/summarize?url=${encodeURIComponent(article.url)}`);
    else toast.error("Article URL not available for summarisation");
  };

  // --- Dynamic Styling Configuration (based on 'size' prop) ---
  const sizeClasses = {
    small: "flex space-x-3 border-b border-gray-200 pb-3", // Horizontal layout for small
    medium: "block border border-gray-200 hover:border-black transition-all duration-200", // Standard card layout
    large: "block border-b border-gray-300",
    hero: "relative border-b border-gray-300",
  };

  const imageClasses = {
    small: "w-20 h-20 flex-shrink-0 rounded-none", 
    medium: "w-full h-48 rounded-none", 
    large: "w-full h-64 rounded-none",
    hero: "w-full h-96 rounded-none",
  };

  const titleClasses = {
    small: "text-sm font-bold line-clamp-2 font-serif leading-snug", 
    medium: "text-lg font-bold line-clamp-3 font-serif leading-snug", 
    large: "text-xl font-extrabold line-clamp-3 font-serif leading-tight", 
    hero: "text-4xl font-extrabold text-white font-serif leading-tight", 
  };
  // --- END STYLING CONFIGURATION ---

  return (
    <div
      // Main card container: Applies base styles, size-specific layout, and navigation on click
      className={`bg-white hover:bg-gray-50 transition-colors duration-300 cursor-pointer ${className} ${sizeClasses[size]}`}
      onClick={handleReadMore}
      style={{ overflow: "visible" }}
    >
      <div className={sizeClasses[size].includes("flex") ? "" : "block"}>
        
        {/* Image Section */}
        <div
          className={`${imageClasses[size]} overflow-hidden ${
            size === "hero" ? "relative" : "" // Hero images need a relative container for text overlay
          }`}
        >
          <img
            src={article.image || article.urlToImage || "/placeholder.jpg"}
            alt={title}
            // Hover effect for visual engagement
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
          />
          
          {/* Hero Size: Text Overlay on Image */}
          {size === "hero" && (
            <div className="absolute inset-0 bg-black bg-opacity-40 flex flex-col justify-end p-6">
              {/* Category tag */}
              <span className="border border-white text-white px-3 py-1 rounded-none text-xs font-medium w-fit mb-3">
                {category || "GENERAL"}
              </span>
              <h1 className={titleClasses[size]}>{title}</h1>
              {/* Metadata in Overlay */}
              <div className="flex items-center space-x-4 mt-3 text-white text-sm font-sans">
                <div className="flex items-center space-x-1">
                  <User className="w-4 h-4" />
                  <span>{author || "Unknown Author"}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Clock className="w-4 h-4" />
                  <span>{new Date(timestamp).toLocaleDateString() || "N/A"}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Details Section (for all sizes except hero) */}
        {size !== "hero" && (
          <div className={`${size === "small" ? "flex-1 p-0" : "p-4"}`}>
            {size !== "small" && (
              // Category Tag
              <span className="text-black border-b border-gray-400 px-0 py-0 text-xs font-medium uppercase tracking-wider">
                {category || "GENERAL"}
              </span>
            )}
            
            {/* Title */}
            <h3
              className={`${titleClasses[size]} ${
                size === "small" ? "mb-1" : "mt-2 mb-2"
              } text-gray-900`}
            >
              {title}
            </h3>
            
            {/* Excerpt/Description (hidden for small size) */}
            {size !== "small" && excerpt && (
              <p className="text-gray-700 text-sm line-clamp-3 mb-3 font-serif">
                {excerpt}
              </p>
            )}

            {/* Metadata Section (Author, Time) */}
            <div 
              className={`flex items-center justify-between text-xs text-gray-500 font-sans ${size === "small" ? "mt-1" : "mt-3 pt-3 border-t border-gray-200"}`}
            >
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-1">
                  <User className="w-3 h-3" />
                  <span>{author || "Unknown"}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Clock className="w-3 h-3" />
                  <span>{new Date(timestamp).toLocaleDateString() || "N/A"}</span>
                </div>
              </div>
              {readTime && <span>{readTime} min read</span>}
            </div>

            {/* Action Buttons Section */}
            {showActions && (
              <div className="mt-4 pt-3 border-t border-gray-200">
                <div className="flex space-x-2 flex-wrap">
                  
                  {/* Read More Button (Internal link) */}
                  <button
                    onClick={(e) => { e.stopPropagation(); handleReadMore(e); }}
                    className="border border-black text-black px-3 py-1 rounded-none text-xs font-medium hover:bg-black hover:text-white transition-colors duration-200 flex items-center space-x-1"
                  >
                    <span>Read More</span>
                  </button>

                  {/* Read Original Button (External link) */}
                  <button
                    onClick={(e) => { e.stopPropagation(); handleReadOriginal(e); }}
                    className="text-gray-700 border border-gray-400 hover:bg-gray-100 px-3 py-1 rounded-none text-xs font-medium transition-colors duration-200 flex items-center space-x-1"
                  >
                    <ExternalLink className="w-3 h-3" />
                    <span>Original</span>
                  </button>

                  {/* Summarise Button */}
                  <button
                    onClick={(e) => { e.stopPropagation(); handleSummarise(e); }}
                    className="text-gray-700 border border-gray-400 hover:bg-gray-100 px-3 py-1 rounded-none text-xs font-medium transition-colors duration-200 flex items-center space-x-1"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>Summarise</span>
                  </button>

                  {/* Save Button (status-dependent styling) */}
                  <button
                    onClick={(e) => { e.stopPropagation(); handleSave(e); }}
                    className={`text-gray-700 border border-gray-400 hover:bg-gray-100 px-3 py-1 rounded-none text-xs font-medium transition-colors duration-200 flex items-center space-x-1 ${saved ? 'bg-blue-50 border-blue-400 text-blue-600' : ''}`}
                  >
                    <Bookmark className={`w-3 h-3 ${saved ? 'fill-current' : ''}`} />
                    <span>{saved ? "Saved" : "Save"}</span>
                  </button>
                  
                </div>
                
                {/* Like/Dislike/Share Group (separated for styling control) */}
                <div className="flex items-center space-x-1 relative z-50 mt-3">
                  
                  {/* Like Button (status-dependent styling) */}
                  <button
                    onClick={(e) => { e.stopPropagation(); handleLike(e); }}
                    className={`p-1 rounded-none transition-colors duration-200 ${
                      liked
                        ? "text-red-500 hover:bg-red-50"
                        : "text-gray-400 hover:text-red-500 hover:bg-gray-100"
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${liked ? "fill-current" : ""}`} />
                  </button>

                  {/* Dislike Button (status-dependent styling) */}
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDislike(e); }}
                    className={`p-1 rounded-none transition-colors duration-200 ${
                      disliked
                        ? "text-blue-500 hover:bg-blue-50"
                        : "text-gray-400 hover:text-blue-500 hover:bg-gray-100"
                    }`}
                  >
                    <ThumbsDown className={`w-4 h-4 ${disliked ? "fill-current" : ""}`} />
                  </button>

                  {/* Share Button with Dropdown Menu */}
                  <div className="relative">
                    <button
                      onClick={(e) => { e.stopPropagation(); setShowShareMenu(!showShareMenu); }}
                      className="p-1 rounded-none text-gray-400 hover:text-black hover:bg-gray-100 transition-colors duration-200"
                    >
                      <Share2 className="w-4 h-4" />
                    </button>

                    {/* Share Dropdown List */}
                    {showShareMenu && (
                      <div className="absolute right-0 top-8 bg-white border border-black rounded-none shadow-xl py-2 z-50 min-w-32">
                        {[
                          "instagram",
                          "linkedin",
                          "reddit",
                          "twitter",
                          "facebook",
                          "whatsapp",
                        ].map((platform) => (
                          <button
                            key={platform}
                            onClick={(e) => { e.stopPropagation(); handleShare(platform); }}
                            className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center space-x-2"
                          >
                            <span>
                              {platform.charAt(0).toUpperCase() + platform.slice(1)}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Source Info Section */}
            <div className="mt-3 pt-3 border-t border-gray-100">
              <div className="flex items-center justify-between text-xs text-gray-500 font-sans">
                <div className="flex items-center space-x-2">
                  <span className="font-medium">
                    {article.source?.name || "Unknown Source"}
                  </span>
                  {/* Verified badge display (conditional) */}
                  {article.source?.verified && (
                    <div className="flex items-center space-x-1">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span>Verified</span>
                    </div>
                  )}
                  {/* Reliability score display (conditional) */}
                  {article.source?.reliability && (
                    <span className="text-gray-400">
                      • Reliability: {article.source.reliability}%
                    </span>
                  )}
                </div>
                
                {/* Quick Link to Original Site (high-contrast) */}
                <button
                  onClick={(e) => { e.stopPropagation(); handleReadOriginal(e); }}
                  className="text-black hover:text-gray-700 transition-colors duration-200 flex items-center space-x-1 border border-black px-2 py-0.5"
                >
                  <ExternalLink className="w-3 h-3" />
                  <span>Original Site</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default NewsCard;
