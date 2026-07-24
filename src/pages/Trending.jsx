import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useNavigate } from 'react-router-dom';
import { Clock, User } from 'lucide-react'; // Import icons for byline style

/**
 * Trending component displays the current top headlines, functioning as a general 
 * 'trending' or 'breaking' news page.
 */
const Trending = () => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  /**
   * Effect to fetch the current top headlines from NewsAPI.
   */
  useEffect(() => {
    const fetchTrendingNews = async () => {
      try {
        setLoading(true);
        // Fetch top headlines for the US market
        const res = await fetch(
          `https://newsapi.org/v2/top-headlines?country=us&pageSize=25&apiKey=${import.meta.env.VITE_NEWS_API_KEY}`
        );
        const data = await res.json();
        if (data.articles) setArticles(data.articles);
      } catch (err) {
        console.error('Error fetching trending news:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchTrendingNews();
  }, []);

  return (
    // Base style: High-contrast white/black, serif font, full height container
    <div className="min-h-screen bg-white text-gray-900 font-serif flex flex-col">
      <Navbar />
      
      {/* Main content container, centered and flexible */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Page Header: Large, bold, minimal black border */}
        <h1 className="text-4xl font-extrabold mb-6 border-b-2 border-black tracking-tighter pb-1">
            Trending Topics
        </h1>
        
        {loading ? (
          <p className="text-gray-500">Loading...</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map((article, index) => (
              <div
                key={index}
                // Card Styling: Sharp border, high contrast hover
                className="bg-white border border-gray-200 hover:border-black transition-all duration-200 overflow-hidden cursor-pointer"
                onClick={() =>
                  navigate(`/article/${encodeURIComponent(article.title)}`, { state: { article } })
                }
              >
                {article.urlToImage && (
                  <img
                    src={article.urlToImage}
                    alt={article.title}
                    className="w-full h-48 object-cover"
                  />
                )}
                <div className="p-4">
                  {/* Title style: bold serif, limited lines */}
                  <h2 className="text-lg font-bold text-gray-900 mb-2 line-clamp-3 font-serif leading-snug">{article.title}</h2>
                  {/* Description style: lighter serif, muted */}
                  <p className="text-gray-600 text-sm mb-3 line-clamp-3 font-serif">{article.description}</p>
                  
                  {/* Source/Date Metadata line */}
                  <div className="flex items-center justify-between pt-2 text-xs text-gray-500 font-sans border-t border-gray-100">
                      <div className="flex items-center space-x-1">
                          <User className="w-3 h-3" />
                          <span>{article.source?.name || 'Unknown Source'}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                          <Clock className="w-3 h-3" />
                          <span>{new Date(article.publishedAt).toLocaleDateString()}</span>
                      </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default Trending;
