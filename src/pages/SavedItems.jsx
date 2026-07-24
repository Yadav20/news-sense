import React, { useState } from 'react';
import { Bookmark, Search, ExternalLink, Trash2, ArrowLeft, FileText, Video, Headphones } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import toast from 'react-hot-toast';

/**
 * SavedItems component displays the user's bookmarked articles and other saved media.
 * It provides client-side search, filtering by type, and removal functionality.
 */
const SavedItems = () => {
  const navigate = useNavigate();
  // Access saved articles and the removal function from AuthContext
  const { savedArticles, unsaveArticle } = useAuth();
  
  // State for controlling the active filter tab (e.g., 'Articles', 'Videos')
  const [activeFilter, setActiveFilter] = useState('All');
  // State for controlling the user's search input
  const [searchQuery, setSearchQuery] = useState('');

  // Available filter options for the saved items list
  const filters = ['All', 'Articles', 'Videos', 'Audio', 'Summaries'];

  /**
   * Transforms the raw savedArticles data from the AuthContext into a standardized 
   * display format, mocking type and metadata where needed.
   */
  const savedItems = savedArticles.map((article) => ({
    id: article.id,
    title: article.title,
    // Note: Type is hardcoded to 'article' here as savedArticles only contains articles
    type: 'article', 
    source: article.source_name || 'Unknown Source',
    savedDate: new Date(article.saved_at).toLocaleDateString(),
    readTime: '5 min read',
    thumbnail: article.image_url,
    url: article.article_url
  }));

  /**
   * Filters saved items based on the active category filter and the search query.
   */
  const filteredItems = savedItems.filter(item => {
    // 1. Filter by category type
    const matchesFilter = activeFilter === 'All' || 
      (activeFilter === 'Articles' && item.type === 'article') ||
      (activeFilter === 'Videos' && item.type === 'video') ||
      (activeFilter === 'Audio' && item.type === 'audio') ||
      (activeFilter === 'Summaries' && item.type === 'summary');
    
    // 2. Filter by search query (checks title and source)
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.source.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesFilter && matchesSearch;
  });

  /**
   * Helper function to return the correct Lucide icon based on the item type.
   */
  const getTypeIcon = (type) => {
    switch (type) {
      case 'video': return <Video className="w-4 h-4 text-gray-700" />;
      case 'audio': return <Headphones className="w-4 h-4 text-gray-700" />;
      case 'summary': return <FileText className="w-4 h-4 text-gray-700" />;
      default: return <FileText className="w-4 h-4 text-gray-700" />;
    }
  };

  /**
   * Handles removing an item by calling the unsaveArticle function from AuthContext.
   * Finds the article URL based on the item's local ID first.
   */
  const handleRemove = (itemId) => {
    const item = savedItems.find(item => item.id === itemId);
    if (item) {
      // unsaveArticle expects the article URL/key
      unsaveArticle(item.url); 
      toast.success('Article removed from saved items');
    }
  };

  return (
    <div className="min-h-screen bg-white font-serif">
      <Navbar />
      
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Header Section */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/account')}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors duration-200 mb-4 font-sans"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm">Back to Account</span>
          </button>
          <h1 className="text-3xl font-bold text-gray-900 border-b-2 border-black pb-1">Saved Items</h1>
          <p className="text-gray-700 mt-2 font-sans">Access your bookmarked articles, videos, and summaries</p>
        </div>

        {/* Search and Filters Container */}
        <div className="bg-white border border-gray-300 p-6 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
            {/* Search Input */}
            <div className="relative flex-1 md:max-w-md">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-gray-500" />
              </div>
              <input
                type="text"
                placeholder="Search saved items..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                // Styling: Sharp border, focus ring to black
                className="block w-full pl-10 pr-3 py-2 border border-gray-400 rounded-none leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-black focus:border-black text-sm font-sans"
              />
            </div>

            {/* Filter Buttons */}
            <div className="flex space-x-2">
              {filters.map((filter) => (
                <button
                  key={filter}
                  onClick={() => setActiveFilter(filter)}
                  // Styling: Active filter uses black bottom border
                  className={`px-3 py-1 rounded-none text-sm font-medium transition-colors duration-200 border-b-2 ${
                    activeFilter === filter
                      ? 'border-black text-gray-900 font-bold'
                      : 'border-transparent text-gray-700 hover:bg-gray-100 font-sans'
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-6 border-b border-gray-200 pb-2">
          <p className="text-sm text-gray-500 font-sans">
            {filteredItems.length} {filteredItems.length === 1 ? 'item' : 'items'} found
          </p>
        </div>

        {/* Saved Items List */}
        <div className="space-y-4">
          {filteredItems.map((item) => (
            <div 
              key={item.id} 
              // Item container styling: Sharp border, high contrast hover
              className="bg-white border border-gray-300 hover:border-black transition-colors duration-300 p-6">
              <div className="flex space-x-4">
                
                {/* Thumbnail/Icon Area */}
                {item.thumbnail ? (
                  <div className="flex-shrink-0">
                    <img
                      src={item.thumbnail}
                      alt={item.title}
                      className="w-24 h-24 object-cover rounded-none border border-gray-200"
                    />
                  </div>
                ) : (
                  <div className="flex-shrink-0 w-24 h-24 bg-gray-100 border border-gray-300 rounded-none flex items-center justify-center">
                    {getTypeIcon(item.type)}
                  </div>
                )}

                {/* Content Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-gray-900 mb-2 hover:text-black transition-colors duration-200 cursor-pointer font-serif">
                        {item.title}
                      </h3>
                      <div className="flex items-center space-x-4 text-sm text-gray-500 mb-3 font-sans">
                        {/* Type Icon and Label */}
                        <div className="flex items-center space-x-1">
                          {getTypeIcon(item.type)}
                          <span className="capitalize">{item.type}</span>
                        </div>
                        <span>•</span>
                        <span>{item.source}</span>
                        <span>•</span>
                        <span>Saved {item.savedDate}</span>
                        {/* Time/Word Count */}
                        {(item.readTime || item.duration || item.wordCount) && (
                          <>
                            <span>•</span>
                            <span>{item.readTime || item.duration || item.wordCount}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Actions (Open, Summarise, Remove) */}
                  <div className="flex items-center justify-between border-t border-gray-200 pt-3 mt-3">
                    <button
                      onClick={() => window.open(item.url, '_blank')}
                      // Open Button: High-contrast black border
                      className="border border-black text-black px-3 py-1 rounded-none hover:bg-black hover:text-white transition-colors duration-200 font-medium text-sm flex items-center space-x-2 font-sans"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>Open</span>
                    </button>
                    {/* Summarise Button (Only for articles) */}
                    {item.type === 'article' && (
                      <button 
                        // Summarise Button: Gray border
                        className="text-gray-700 border border-gray-400 hover:bg-gray-100 px-3 py-1 rounded-none transition-colors duration-200 font-medium text-sm font-sans"
                      >
                        Summarise
                      </button>
                    )}
                    <button
                      onClick={() => handleRemove(item.id)}
                      // Remove Button: Subtle icon hover
                      className="text-gray-500 hover:text-red-600 transition-colors duration-200 p-2"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {filteredItems.length === 0 && (
          <div className="bg-white border border-gray-300 p-12 text-center">
            <Bookmark className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-gray-900 mb-2 font-serif">No saved items found</h3>
            <p className="text-gray-700 font-sans mb-6">
              {searchQuery ? 'Try adjusting your search terms' : 'Start saving articles, videos, and summaries to access them here'}
            </p>
            <button
              onClick={() => navigate('/')}
              // Browse Button: High-contrast black fill
              className="bg-black text-white px-6 py-2 rounded-none hover:bg-gray-800 transition-colors duration-200 font-medium font-sans"
            >
              Browse News
            </button>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default SavedItems;
