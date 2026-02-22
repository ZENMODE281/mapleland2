import React from 'react';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { ExternalLink, Calendar, TrendingUp, Globe } from 'lucide-react';

const NewsCard = ({ article }) => {
  const {
    id,
    title,
    excerpt,
    source,
    category,
    published_at,
    image_url,
    url,
    is_trending,
    trending_score
  } = article;

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-CA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getCategoryColor = (category) => {
    const colors = {
      'politics': 'bg-red-100 text-red-800',
      'world': 'bg-blue-100 text-blue-800',
      'business': 'bg-green-100 text-green-800',
      'sports': 'bg-orange-100 text-orange-800',
      'technology': 'bg-purple-100 text-purple-800',
      'health': 'bg-pink-100 text-pink-800',
      'arts': 'bg-indigo-100 text-indigo-800'
    };
    return colors[category] || 'bg-gray-100 text-gray-800';
  };

  const handleReadMore = () => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <Card className="hover:shadow-md transition-shadow duration-200">
      <CardContent className="p-0">
        {/* Image */}
        {image_url && (
          <div className="relative">
            <img 
              src={image_url} 
              alt={title}
              className="w-full h-48 object-cover rounded-t-lg"
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
            {is_trending && (
              <Badge className="absolute top-2 right-2 bg-red-600 text-white">
                <TrendingUp className="h-3 w-3 mr-1" />
                Trending
              </Badge>
            )}
          </div>
        )}
        
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className={getCategoryColor(category)}>
                {category.charAt(0).toUpperCase() + category.slice(1)}
              </Badge>
              {!image_url && is_trending && (
                <Badge className="bg-red-600 text-white">
                  <TrendingUp className="h-3 w-3 mr-1" />
                  Trending
                </Badge>
              )}
            </div>
            <span className="text-sm text-gray-500 flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {formatDate(published_at)}
            </span>
          </div>

          {/* Title */}
          <h3 className="text-lg font-semibold text-gray-900 mb-3 line-clamp-2 hover:text-red-600 transition-colors cursor-pointer"
              onClick={handleReadMore}>
            {title}
          </h3>

          {/* Excerpt */}
          <p className="text-gray-600 mb-4 line-clamp-3">
            {excerpt}
          </p>

          {/* Footer */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Globe className="h-4 w-4" />
              <span className="font-medium">{source}</span>
              {trending_score && (
                <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                  Score: {Math.round(trending_score)}
                </span>
              )}
            </div>
            
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleReadMore}
              className="text-red-600 border-red-200 hover:bg-red-50 hover:border-red-300"
            >
              <ExternalLink className="h-4 w-4 mr-1" />
              Read More
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default NewsCard;

