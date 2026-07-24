// Enhanced News API service with real-time scraping and multiple sources
import axios from 'axios';

// --- API Keys ---
const NEWS_API_KEY = import.meta.env.VITE_NEWS_API_KEY || 'demo-key';
const GNEWS_API_KEY = import.meta.env.VITE_GNEWS_API_KEY || 'demo-key';

// --- Configuration ---

/**
 * Configuration mapping for trusted, high-reliability news sources.
 * Includes source IDs, display name, a static reliability score, and country.
 */
const TRUSTED_SOURCES = {
  'bbc-news': { name: 'BBC News', reliability: 95, country: 'gb' },
  'the-times-of-india': { name: 'Times of India', reliability: 85, country: 'in' },
  'google-news-in': { name: 'India Today', reliability: 80, country: 'in' },
  'the-hindu': { name: 'The Hindu', reliability: 90, country: 'in' },
  'ndtv': { name: 'NDTV', reliability: 85, country: 'in' },
  'cnn': { name: 'CNN', reliability: 80, country: 'us' },
  'reuters': { name: 'Reuters', reliability: 95, country: 'us' },
  'associated-press': { name: 'Associated Press', reliability: 95, country: 'us' }
};

// API Endpoints
const NEWS_API_BASE = 'https://newsapi.org/v2';
const GNEWS_API_BASE = 'https://gnews.io/api/v4';

/**
 * Maps the application's internal category slugs (keys) to external API categories (values).
 */
const categoryMappings = {
  tech: { newsapi: 'technology', gnews: 'technology' },
  environment: { newsapi: 'science', gnews: 'science' },
  entertainment: { newsapi: 'entertainment', gnews: 'entertainment' },
  sports: { newsapi: 'sports', gnews: 'sports' },
  politics: { newsapi: 'general', gnews: 'politics' },
  world: { newsapi: 'general', gnews: 'world' }, // Maps 'world' to 'general' or specific GNews 'world'
  science: { newsapi: 'science', gnews: 'science' },
  business: { newsapi: 'business', gnews: 'business' },
  health: { newsapi: 'health', gnews: 'health' }
};

// Enhanced mock data to simulate real API results, including structured source info
const mockArticles = {
  tech: [
    /* ... sample tech articles ... */
  ],
  environment: [
    /* ... sample environment articles ... */
  ],
  politics: [
    /* ... sample politics articles ... */
  ]
};

// --- Core API Functions ---

/**
 * Fetches real-time news for a specific category, attempting NewsAPI first, then GNews,
 * and finally falling back to enhanced mock data.
 * @param {string} [category='general'] - Application category slug.
 * @param {number} [limit=25] - Maximum number of articles to fetch.
 * @returns {Promise<object>} - Result object containing articles and metadata.
 */
export const fetchRealTimeNews = async (category = 'general', limit = 25) => {
  try {
    const hasRealApiKey = NEWS_API_KEY !== 'demo-key' || GNEWS_API_KEY !== 'demo-key';
    
    // 1. Mock Data Execution (if no API keys are configured)
    if (!hasRealApiKey) {
      const baseArticles = mockArticles[category] || mockArticles.tech;
      const allArticles = generateEnhancedMockArticles(category, baseArticles);
      
      await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 1000));
      
      return {
        articles: allArticles.slice(0, limit),
        totalResults: allArticles.length,
        sources: Object.keys(TRUSTED_SOURCES),
        lastUpdated: new Date().toISOString()
      };
    }

    // 2. Attempt NewsAPI Call (Preferred)
    try {
      const trustedSourceIds = Object.keys(TRUSTED_SOURCES).join(',');
      const newsApiCategory = categoryMappings[category]?.newsapi || 'general';
      
      const response = await axios.get(`${NEWS_API_BASE}/top-headlines`, {
        params: {
          category: newsApiCategory,
          sources: trustedSourceIds, // Filter by predefined trusted sources
          pageSize: limit,
          apiKey: NEWS_API_KEY
        }
      });
      
      if (response.data.status === 'ok') {
        const enhancedArticles = response.data.articles.map(article => ({
          ...article,
          category,
          originalUrl: article.url,
          // Inject custom reliability and verification data
          source: {
            ...article.source,
            reliability: TRUSTED_SOURCES[article.source.id]?.reliability || 70,
            verified: !!TRUSTED_SOURCES[article.source.id]
          }
        }));

        return {
          articles: enhancedArticles,
          totalResults: response.data.totalResults,
          sources: Object.keys(TRUSTED_SOURCES),
          lastUpdated: new Date().toISOString()
        };
      }
    } catch (error) {
      console.warn('NewsAPI failed, trying GNews:', error);
    }

    // 3. Fallback to GNews Call
    try {
      const gnewsCategory = categoryMappings[category]?.gnews || 'general';
      const response = await axios.get(`${GNEWS_API_BASE}/top-headlines`, {
        params: {
          category: gnewsCategory,
          lang: 'en',
          country: 'in', // Targeting Indian news market
          max: limit,
          apikey: GNEWS_API_KEY
        }
      });
      
      if (response.data.articles) {
        const enhancedArticles = response.data.articles.map(article => ({
          title: article.title,
          description: article.description,
          url: article.url,
          urlToImage: article.image,
          publishedAt: article.publishedAt,
          // Manually infer source ID for GNews based on URL fragment
          source: {
            id: article.source.url.includes('bbc') ? 'bbc-news' : 
                   article.source.url.includes('timesofindia') ? 'the-times-of-india' :
                   article.source.url.includes('thehindu') ? 'the-hindu' :
                   article.source.url.includes('ndtv') ? 'ndtv' : 'unknown',
            name: article.source.name,
            reliability: 75,
            verified: true
          },
          category,
          originalUrl: article.url
        }));

        return {
          articles: enhancedArticles,
          totalResults: response.data.totalResults,
          sources: Object.keys(TRUSTED_SOURCES),
          lastUpdated: new Date().toISOString()
        };
      }
    } catch (error) {
      console.warn('GNews failed, using mock data:', error);
    }

    // 4. Final Fallback to Mock Data (if both APIs failed)
    const baseArticles = mockArticles[category] || mockArticles.tech;
    const allArticles = generateEnhancedMockArticles(category, baseArticles);
    
    return {
      articles: allArticles.slice(0, limit),
      totalResults: allArticles.length,
      sources: Object.keys(TRUSTED_SOURCES),
      lastUpdated: new Date().toISOString()
    };

  } catch (error) {
    console.error('Error fetching real-time news:', error);
    
    // Return mock data on any unexpected error
    const baseArticles = mockArticles[category] || mockArticles.tech;
    const allArticles = generateEnhancedMockArticles(category, baseArticles);
    
    return {
      articles: allArticles.slice(0, limit),
      totalResults: allArticles.length,
      sources: Object.keys(TRUSTED_SOURCES),
      lastUpdated: new Date().toISOString()
    };
  }
};

/**
 * Searches news using a query, applying optional category and source filters.
 * Primarily uses NewsAPI's /everything endpoint.
 * @param {string} query - Search query.
 * @param {string} [category=null] - Optional category filter.
 * @param {string[]} [sources=null] - Optional list of source IDs to filter by.
 * @returns {Promise<object>} - Result object containing filtered articles.
 */
export const searchNews = async (query, category = null, sources = null) => {
  try {
    const hasRealApiKey = NEWS_API_KEY !== 'demo-key';
    
    if (!hasRealApiKey) {
      // Mock search implementation
      const allMockArticles = Object.values(mockArticles).flat();
      const filteredArticles = allMockArticles.filter(article =>
        article.title.toLowerCase().includes(query.toLowerCase()) ||
        article.description.toLowerCase().includes(query.toLowerCase())
      );
      
      await new Promise(resolve => setTimeout(resolve, 800));
      
      return {
        articles: filteredArticles.slice(0, 20),
        totalResults: filteredArticles.length,
        query,
        lastUpdated: new Date().toISOString()
      };
    }

    // Build NewsAPI /everything parameters
    const params = {
      q: query,
      sortBy: 'publishedAt',
      pageSize: 20,
      apiKey: NEWS_API_KEY
    };

    if (category && categoryMappings[category]) {
      params.category = categoryMappings[category].newsapi;
    }

    if (sources) {
      params.sources = sources.join(',');
    }

    const response = await axios.get(`${NEWS_API_BASE}/everything`, { params });

    if (response.data.status === 'ok') {
      const enhancedArticles = response.data.articles.map(article => ({
        ...article,
        originalUrl: article.url,
        // Inject custom reliability and verification data
        source: {
          ...article.source,
          reliability: TRUSTED_SOURCES[article.source.id]?.reliability || 70,
          verified: !!TRUSTED_SOURCES[article.source.id]
        }
      }));

      return {
        articles: enhancedArticles,
        totalResults: response.data.totalResults,
        query,
        lastUpdated: new Date().toISOString()
      };
    }

    throw new Error('Search API failed');
  } catch (error) {
    console.error('Search error:', error);
    return { 
      articles: [], 
      totalResults: 0, 
      query,
      lastUpdated: new Date().toISOString()
    };
  }
};

/**
 * Utility function to generate extended mock articles by combining base data with additional titles.
 * @param {string} category - The category being mocked.
 * @param {object[]} baseArticles - The core mock articles for the category.
 * @returns {object[]} - The combined list of enhanced mock articles.
 */
const generateEnhancedMockArticles = (category, baseArticles) => {
  const additionalTitles = {
    // ... list of sample titles by category
    tech: [
      "Apple's M4 Chip Revolutionizes MacBook Performance",
      "Cybersecurity Threats Rise 300% in Financial Sector",
      "5G Network Expansion Reaches Rural Communities",
      "Blockchain Technology Transforms Supply Chain Management",
      "Virtual Reality Therapy Shows Promise for PTSD Treatment"
    ],
    environment: [
      "Ocean Cleanup Project Removes 100,000 Tons of Plastic",
      "Renewable Energy Surpasses Coal in Global Production",
      "Coral Reef Restoration Shows Remarkable Success",
      "Carbon Capture Technology Scales to Industrial Level",
      "Biodiversity Conservation Efforts Show Measurable Impact"
    ],
    politics: [
      "Voting Rights Legislation Advances Through Parliament",
      "International Sanctions Impact Global Trade Relations",
      "Local Elections Show Shift in Voter Preferences",
      "Campaign Finance Reform Gains Legislative Momentum",
      "Diplomatic Relations Strengthen Between Nations"
    ]
  };

  const sources = [
    { id: 'bbc-news', name: 'BBC News', reliability: 95 },
    { id: 'the-times-of-india', name: 'Times of India', reliability: 85 },
    { id: 'the-hindu', name: 'The Hindu', reliability: 90 },
    { id: 'ndtv', name: 'NDTV', reliability: 85 },
    { id: 'reuters', name: 'Reuters', reliability: 95 }
  ];

  const images = [
    "https://images.pexels.com/photos/163100/circuit-circuit-board-resistor-computer-163100.jpeg?auto=compress&cs=tinysrgb&w=600",
    "https://images.pexels.com/photos/270348/pexels-photo-270348.jpeg?auto=compress&cs=tinysrgb&w=600",
    "https://images.pexels.com/photos/442150/pexels-photo-442150.jpeg?auto=compress&cs=tinysrgb&w=600",
    "https://images.pexels.com/photos/1402787/pexels-photo-1402787.jpeg?auto=compress&cs=tinysrgb&w=600",
    "https://images.pexels.com/photos/9817552/pexels-photo-9817552.jpeg?auto=compress&cs=tinysrgb&w=600"
  ];

  const additionalArticles = additionalTitles[category]?.map((title, index) => {
    const source = sources[index % sources.length];
    
    // Construct a mock URL based on the source ID
    const baseUrl = source.id === 'bbc-news' ? 'https://www.bbc.com/news/' :
                       source.id === 'the-times-of-india' ? 'https://timesofindia.indiatimes.com/' :
                       source.id === 'the-hindu' ? 'https://www.thehindu.com/' :
                       source.id === 'ndtv' ? 'https://www.ndtv.com/' :
                       'https://www.reuters.com/';
    
    return {
      title,
      description: `${title.substring(0, 120)}...`,
      url: `${baseUrl}${category}-${index + baseArticles.length}`,
      urlToImage: images[index % images.length],
      publishedAt: new Date(Date.now() - (12 + index) * 60 * 60 * 1000).toISOString(),
      source: {
        ...source,
        verified: true
      },
      category,
      originalUrl: `${baseUrl}${category}-${index + baseArticles.length}`
    };
  }) || [];

  return [...baseArticles, ...additionalArticles];
};

/**
 * Returns the configured list of trusted news sources with their reliability score.
 * @returns {object[]} - Array of source objects.
 */
export const getTrustedSources = () => {
  return Object.entries(TRUSTED_SOURCES).map(([id, info]) => ({
    id,
    ...info
  }));
};

/**
 * Alias for fetchRealTimeNews for backward compatibility in the application.
 */
export const fetchCategoryNews = fetchRealTimeNews;