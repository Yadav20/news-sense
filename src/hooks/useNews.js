import { useState, useEffect } from 'react';
import { fetchCategoryNews } from '../lib/newsApi';

export const useNews = (category) => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [totalResults, setTotalResults] = useState(0);

  useEffect(() => {
    const loadNews = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const result = await fetchCategoryNews(category, 25);
        setArticles(result.articles);
        setTotalResults(result.totalResults);
      } catch (err) {
        setError(err.message);
        console.error('Error loading news:', err);
      } finally {
        setLoading(false);
      }
    };

    if (category) {
      loadNews();
    }
  }, [category]);

  const refreshNews = async () => {
    try {
      setLoading(true);
      const result = await fetchCategoryNews(category, 25);
      setArticles(result.articles);
      setTotalResults(result.totalResults);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return {
    articles,
    loading,
    error,
    totalResults,
    refreshNews
  };
};