import React, { useState, useEffect } from 'react';
import { Sparkles, Clock, User, TrendingUp } from 'lucide-react'; // TrendingUp added for filter bar, User for article card
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

/**
 * Environment component displays news articles related to environment/science topics.
 * It features a sidebar for detailed filtering based on keywords and provides
 * in-card AI summarization functionality.
 */
const Environment = () => {
  const navigate = useNavigate();

  // --- State Management ---
  const [articles, setArticles] = useState([]);
  const [activeFilter, setActiveFilter] = useState('Latest'); // Controls sorting/display style ('Latest' or 'Trending')
  const [activeCategory, setActiveCategory] = useState('All'); // Controls content filtering (e.g., 'Pollution')
  const [loadingSummary, setLoadingSummary] = useState({}); // Tracks loading state for individual summaries
  const [summaries, setSummaries] = useState({}); // Stores generated summaries keyed by article index

  // --- Configuration Data ---
  const filters = ['Latest', 'Trending'];
  const categories = ['All', 'Climate', 'Sustainability', 'Conservation', 'Pollution', 'Wildlife'];
  const quickPicks = ['Climate Change', 'Renewable Energy', 'Deforestation', 'Environmental Policy'];

  /**
   * Keyword mapping used for filtering articles when a sub-category is selected.
   * Articles must contain one of these keywords in their title/description/content.
   */
  const categoryKeywords = {
    All: [],
    Climate: ['climate', 'global warming', 'temperature', 'greenhouse'],
    Sustainability: ['sustainability', 'sustainable', 'eco-friendly', 'renewable'],
    Conservation: ['conservation', 'wildlife', 'nature reserve', 'protection'],
    Pollution: ['pollution', 'air quality', 'plastic', 'emissions', 'waste'],
    Wildlife: ['wildlife', 'animals', 'species', 'biodiversity'],
  };

  /**
   * Effect to fetch the initial set of environment news articles from NewsAPI.
   * Note: It fetches the 'science' category, as NewsAPI doesn't have a dedicated 'environment' category.
   */
  useEffect(() => {
    const fetchEnvironmentNews = async () => {
      try {
        const res = await fetch(
          `https://newsapi.org/v2/top-headlines?category=science&pageSize=25&language=en&apiKey=${
            import.meta.env.VITE_NEWS_API_KEY
          }`
        );
        const data = await res.json();
        if (data.articles) setArticles(data.articles);
      } catch (err) {
        console.error('Error fetching news:', err);
      }
    };
    fetchEnvironmentNews();
  }, []);

  /**
   * Handles calling the Hugging Face API proxy to generate an AI summary for an article.
   * @param {object} article - The article data object.
   * @param {number} index - The unique index/key for the article state tracking.
   */
  const handleSummarise = async (article, index) => {
    try {
      setLoadingSummary((prev) => ({ ...prev, [index]: true }));

      // API call to Hugging Face summarization model
      const response = await fetch(
        'https://api-inference.huggingface.co/models/facebook/bart-large-cnn',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${import.meta.env.VITE_HF_API_KEY}`,
            'Content-Type': 'application/json',
          },
          // Send article content or description/title for summarization
          body: JSON.stringify({ inputs: article.description || article.content || article.title }),
        }
      );

      const result = await response.json();

      if (result && Array.isArray(result) && result[0]?.summary_text) {
        setSummaries((prev) => ({ ...prev, [index]: result[0].summary_text }));
      } else {
        setSummaries((prev) => ({ ...prev, [index]: 'No summary available.' }));
      }
    } catch (error) {
      console.error('Error summarizing:', error);
      setSummaries((prev) => ({ ...prev, [index]: 'Failed to summarise.' }));
    } finally {
      setLoadingSummary((prev) => ({ ...prev, [index]: false }));
    }
  };

  /**
   * Applies filtering based on the active filter and category keywords.
   */
  const filteredArticles = articles.filter((article, index) => {
    // Simulate 'Trending' by limiting the number of visible articles
    if (activeFilter === 'Trending' && index >= 12) return false;

    if (activeCategory === 'All') return true;

    // Filter by keywords if a specific category is selected
    const keywords = categoryKeywords[activeCategory] || [];
    
    // Combine title, description, and content for a comprehensive keyword search
    const content = (
      article.title +
      ' ' +
      (article.description || '') +
      ' ' +
      (article.content || '')
    ).toLowerCase();

    // Return true if any of the category's keywords are found in the article content
    return keywords.some((keyword) => content.includes(keyword.toLowerCase()));
  });

  return (
    <div className="min-h-screen bg-white text-gray-900 font-serif">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Category Header */}
        <h1 className="text-4xl font-extrabold mb-6 border-b-2 border-black tracking-tighter pb-1">
          Environment
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Left Sidebar: Topic Filters */}
          <div className="lg:col-span-1">
            <div className="bg-white border-r border-black p-6 sticky top-24">
              
              {/* Main Category Filters */}
              <div className="mb-8 border-b border-gray-200 pb-4">
                <h3 className="text-lg font-bold text-gray-900 mb-4 uppercase tracking-wider border-b-2 border-black pb-1">Environment Topics</h3>
                <div className="space-y-2">
                  {categories.map((category) => (
                    <button
                      key={category}
                      onClick={() => setActiveCategory(category)}
                      // Dynamic styling for active category
                      className={`w-full text-left px-3 py-2 rounded-none text-sm font-serif transition-colors duration-100 border-b border-gray-100 ${
                        activeCategory === category
                          ? 'bg-gray-100 text-gray-900 font-bold' 
                          : 'text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      {category}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quick Picks (Secondary Filters) */}
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-4 uppercase tracking-wider border-b-2 border-black pb-1">Quick Picks</h3>
                <div className="grid grid-cols-2 gap-2">
                  {quickPicks.map((pick) => (
                    <button
                      key={pick}
                      onClick={() => setActiveCategory(pick)}
                      // Styling: Bordered, high contrast
                      className="px-3 py-1 text-xs font-medium text-gray-700 bg-white border border-gray-400 rounded-none hover:bg-gray-100 transition-colors duration-200"
                    >
                      {pick}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-3">
            
            {/* Filter Bar (Latest / Trending) */}
            <div className="flex items-center justify-between mb-6 border-b border-gray-200 pb-2">
              <div className="flex space-x-2">
                {filters.map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setActiveFilter(filter)}
                    // Dynamic styling: Active filter gets a black bottom border
                    className={`px-3 py-1 rounded-none text-sm font-medium transition-colors duration-200 border-b-2 ${
                      activeFilter === filter
                        ? 'border-black text-gray-900 font-bold'
                        : 'border-transparent text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>
              <div className="text-sm text-gray-500 font-sans">{filteredArticles.length} results</div>
            </div>

            {/* Spotlight Article (First result) */}
            {filteredArticles.length > 0 && (
              <div
                className="bg-white border-b border-gray-300 pb-8 overflow-hidden mb-8 cursor-pointer"
                onClick={() =>
                  navigate(`/article/${encodeURIComponent(filteredArticles[0].title)}`, {
                    state: { article: filteredArticles[0] },
                  })
                }
              >
                {filteredArticles[0].urlToImage && (
                  <img
                    src={filteredArticles[0].urlToImage}
                    alt={filteredArticles[0].title}
                    className="w-full h-auto max-h-96 object-cover"
                  />
                )}
                <div className="pt-6">
                  <h2 className="text-3xl font-bold text-gray-900 mb-3 font-serif leading-tight">{filteredArticles[0].title}</h2>
                  <p className="text-gray-700 mb-4 font-serif text-lg">{filteredArticles[0].description}</p>
                  
                  {/* Article Metadata */}
                  <div className="flex items-center text-xs text-gray-500 font-sans space-x-2">
                      <User className="w-3 h-3" />
                      <span>{filteredArticles[0].source?.name || 'Unknown Source'}</span>
                      <Clock className="w-3 h-3" />
                      <span>{new Date(filteredArticles[0].publishedAt).toLocaleDateString()}</span>
                  </div>
                  <span className="text-black font-medium text-sm mt-3 inline-block hover:underline">Read Full Story →</span>
                </div>
              </div>
            )}

            {/* Articles Grid (Remaining articles) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredArticles.slice(1).map((article, index) => (
                <div
                  key={index}
                  className="bg-white border border-gray-200 hover:border-black transition-all duration-200 overflow-hidden cursor-pointer"
                  onClick={() =>
                    navigate(`/article/${encodeURIComponent(article.title)}`, { state: { article } })
                  }
                >
                  {article.urlToImage && (
                    <img src={article.urlToImage} alt={article.title} className="w-full h-40 object-cover" />
                  )}
                  <div className="p-4">
                    <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-3 font-serif leading-snug">{article.title}</h3>
                    <p className="text-gray-600 text-sm mb-3 line-clamp-3 font-serif">{article.description}</p>
                    
                    {/* Source/Date Metadata */}
                    <div className="flex items-center justify-between mb-3 text-xs text-gray-500 font-sans border-t border-gray-100 pt-2">
                      <div className="flex items-center space-x-1">
                          <User className="w-3 h-3" />
                          <span>{article.source?.name}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                          <Clock className="w-3 h-3" />
                          <span>{new Date(article.publishedAt).toLocaleDateString()}</span>
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex space-x-2 border-t border-gray-200 pt-3">
                      <span className="border border-black text-black px-3 py-1 rounded-none text-xs font-medium hover:bg-black hover:text-white transition-colors duration-200">Read</span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSummarise(article, index + 1);
                        }}
                        disabled={loadingSummary[index + 1]}
                        className="flex items-center space-x-1 text-gray-700 border border-gray-400 hover:bg-gray-100 px-3 py-1 rounded-none text-xs font-medium transition-colors duration-200 disabled:opacity-50"
                      >
                        <Sparkles className="w-3 h-3" />
                        <span>{loadingSummary[index + 1] ? 'Summarising...' : 'Summarise'}</span>
                      </button>
                    </div>

                    {/* Summary Display */}
                    {summaries[index + 1] && (
                      <div className="mt-3 p-3 bg-gray-50 border border-gray-300 rounded-none text-sm text-gray-700 font-serif">
                        {summaries[index + 1]}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Environment;

