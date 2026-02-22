import { useState, useEffect } from 'react';

const API_BASE_URL = 'http://localhost:5000/api';

export const useNews = () => {
  const [news, setNews] = useState([]);
  const [trending, setTrending] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchNews = async () => {
    try {
      setLoading(true);
      
      // Fetch regular news
      const newsResponse = await fetch(`${API_BASE_URL}/news?limit=20`);
      if (newsResponse.ok) {
        const newsData = await newsResponse.json();
        setNews(newsData);
      }
      
      // Fetch trending news
      const trendingResponse = await fetch(`${API_BASE_URL}/news/trending?limit=10`);
      if (trendingResponse.ok) {
        const trendingData = await trendingResponse.json();
        setTrending(trendingData);
      }
      
      // Fetch categories
      const categoriesResponse = await fetch(`${API_BASE_URL}/news/categories`);
      if (categoriesResponse.ok) {
        const categoriesData = await categoriesResponse.json();
        setCategories(categoriesData);
      }
      
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const refreshNews = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/news/refresh`, {
        method: 'POST'
      });
      if (response.ok) {
        // Refresh the news data after successful refresh
        await fetchNews();
        return true;
      }
      return false;
    } catch (err) {
      console.error('Failed to refresh news:', err);
      return false;
    }
  };

  const getNewsByCategory = async (category) => {
    try {
      const response = await fetch(`${API_BASE_URL}/news?category=${category}&limit=20`);
      if (response.ok) {
        return await response.json();
      }
      return [];
    } catch (err) {
      console.error('Failed to fetch news by category:', err);
      return [];
    }
  };

  useEffect(() => {
    fetchNews();
    
    // Set up periodic refresh (every 30 minutes)
    const interval = setInterval(fetchNews, 30 * 60 * 1000);
    
    return () => clearInterval(interval);
  }, []);

  return {
    news,
    trending,
    categories,
    loading,
    error,
    refreshNews,
    getNewsByCategory,
    refetch: fetchNews
  };
};

