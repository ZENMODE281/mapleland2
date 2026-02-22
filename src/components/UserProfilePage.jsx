import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { CalendarDays, MapPin, MessageSquare, ThumbsUp, TrendingUp, User, Heart, Star } from 'lucide-react';

const UserProfilePage = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [userPosts, setUserPosts] = useState([]);
  const [likedPosts, setLikedPosts] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('posts');

  useEffect(() => {
    fetchUserProfile();
    fetchUserPosts();
    fetchLikedPosts();
    fetchFavorites();
  }, [userId]);

  const fetchUserProfile = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/users/${userId}/profile`);
      if (!response.ok) {
        throw new Error('Failed to fetch user profile');
      }
      const data = await response.json();
      setProfile(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserPosts = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/users/${userId}/posts`);
      if (response.ok) {
        const data = await response.json();
        setUserPosts(data.posts || []);
      }
    } catch (err) {
      console.error('Failed to fetch user posts:', err);
    }
  };

  const fetchLikedPosts = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/users/${userId}/liked-posts`);
      if (response.ok) {
        const data = await response.json();
        setLikedPosts(data.posts || []);
      }
    } catch (err) {
      console.error('Failed to fetch liked posts:', err);
    }
  };

  const fetchFavorites = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/users/${userId}/favorites`);
      if (response.ok) {
        const data = await response.json();
        setFavorites(data.favorites || []);
      }
    } catch (err) {
      console.error('Failed to fetch favorites:', err);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-CA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getInitials = (firstName, lastName) => {
    return `${firstName?.charAt(0) || ''}${lastName?.charAt(0) || ''}`.toUpperCase();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'solved': return 'bg-green-100 text-green-800';
      case 'in-progress': return 'bg-yellow-100 text-yellow-800';
      case 'open': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const PostCard = ({ post, showLikedAt = false, showFavoritedAt = false, contentType = 'post' }) => (
    <Card key={post.id} className="hover:shadow-md transition-shadow cursor-pointer"
          onClick={() => navigate(`/conversation/${post.id}`)}>
      <CardContent className="pt-6">
        <div className="flex justify-between items-start mb-3">
          <div className="flex items-center gap-2">
            {contentType === 'news' && (
              <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700">
                📰 News
              </Badge>
            )}
            <Badge variant="outline" className="text-xs">
              {post.category}
            </Badge>
            {post.status && (
              <Badge className={`text-xs ${getStatusColor(post.status)}`}>
                {post.status === 'open' && '🔍 Open'}
                {post.status === 'in-progress' && '⏳ In Progress'}
                {post.status === 'solved' && '✓ Solved'}
              </Badge>
            )}
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-500">
              {formatDate(post.created_at)}
            </div>
            {showLikedAt && post.liked_at && (
              <div className="text-xs text-red-500 flex items-center gap-1 mt-1">
                <Heart className="h-3 w-3" />
                Liked {formatDate(post.liked_at)}
              </div>
            )}
            {showFavoritedAt && post.favorited_at && (
              <div className="text-xs text-yellow-500 flex items-center gap-1 mt-1">
                <Star className="h-3 w-3" />
                Favorited {formatDate(post.favorited_at)}
              </div>
            )}
          </div>
        </div>
        
        <h3 className="text-lg font-semibold text-gray-900 mb-2 hover:text-red-600">
          {post.title}
        </h3>
        
        <p className="text-gray-600 mb-4 line-clamp-2">
          {post.excerpt || post.content}
        </p>
        
        {post.author_info && (
          <div className="flex items-center gap-2 mb-3 text-sm text-gray-500">
            <span>by</span>
            <span className="font-medium text-red-600">{post.author_info.username}</span>
            {post.author_info.badges && post.author_info.badges.map((badge, idx) => (
              <span key={idx}>{badge.icon}</span>
            ))}
          </div>
        )}
        
        <div className="flex items-center gap-4 text-sm text-gray-500">
          <span className="flex items-center gap-1">
            <ThumbsUp className="h-4 w-4" />
            {post.likes || 0}
          </span>
          <span className="flex items-center gap-1">
            <MessageSquare className="h-4 w-4" />
            {post.replies || 0} replies
          </span>
          {post.views && (
            <span className="flex items-center gap-1">
              <TrendingUp className="h-4 w-4" />
              {post.views} views
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="text-center">
              <User className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Profile Not Found</h3>
              <p className="text-gray-600 mb-4">{error}</p>
              <Button onClick={() => navigate('/')} variant="outline">
                Back to Home
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { user, stats } = profile;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <Button 
            variant="ghost" 
            onClick={() => navigate('/')}
            className="mb-4"
          >
            ← Back to Mapleland
          </Button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Profile Header */}
        <Card className="mb-8">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
              <Avatar className="h-24 w-24">
                <AvatarImage src={user.avatar_url} />
                <AvatarFallback className="text-2xl bg-red-100 text-red-700">
                  {getInitials(user.first_name, user.last_name)}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-3xl font-bold text-gray-900">{user.username}</h1>
                  {user.is_verified && (
                    <Badge variant="secondary" className="bg-green-100 text-green-800">
                      ✓ Verified
                    </Badge>
                  )}
                </div>
                
                <div className="flex flex-wrap gap-2 mb-4">
                  {user.badges && user.badges.map((badge, index) => (
                    <Badge key={index} variant="outline" className="text-sm">
                      {badge.icon} {badge.name}
                    </Badge>
                  ))}
                </div>
                
                {user.bio && (
                  <p className="text-gray-600 mb-4">{user.bio}</p>
                )}
                
                <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                  {user.location && (
                    <div className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      {user.location}
                    </div>
                  )}
                  <div className="flex items-center gap-1">
                    <CalendarDays className="h-4 w-4" />
                    Member since {stats?.member_since || formatDate(user.created_at)}
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <MessageSquare className="h-8 w-8 text-blue-600" />
                <div>
                  <p className="text-2xl font-bold text-gray-900">{userPosts.length}</p>
                  <p className="text-sm text-gray-600">Posts</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <Heart className="h-8 w-8 text-red-600" />
                <div>
                  <p className="text-2xl font-bold text-gray-900">{likedPosts.length}</p>
                  <p className="text-sm text-gray-600">Liked Posts</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <Star className="h-8 w-8 text-yellow-600" />
                <div>
                  <p className="text-2xl font-bold text-gray-900">{favorites.length}</p>
                  <p className="text-sm text-gray-600">Favorites</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <TrendingUp className="h-8 w-8 text-purple-600" />
                <div>
                  <p className="text-2xl font-bold text-gray-900">{stats?.total_likes || 0}</p>
                  <p className="text-sm text-gray-600">Likes Received</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Content Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="posts">My Posts ({userPosts.length})</TabsTrigger>
            <TabsTrigger value="liked">Liked Posts ({likedPosts.length})</TabsTrigger>
            <TabsTrigger value="favorites">Favorites ({favorites.length})</TabsTrigger>
          </TabsList>
          
          <TabsContent value="posts" className="mt-6">
            <div className="space-y-4">
              {userPosts.length === 0 ? (
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center py-8">
                      <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600">No posts yet</p>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                userPosts.map((post) => (
                  <PostCard key={post.id} post={post} />
                ))
              )}
            </div>
          </TabsContent>
          
          <TabsContent value="liked" className="mt-6">
            <div className="space-y-4">
              {likedPosts.length === 0 ? (
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center py-8">
                      <Heart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600">No liked posts yet</p>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                likedPosts.map((post) => (
                  <PostCard key={post.id} post={post} showLikedAt={true} />
                ))
              )}
            </div>
          </TabsContent>
          
          <TabsContent value="favorites" className="mt-6">
            <div className="space-y-4">
              {favorites.length === 0 ? (
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center py-8">
                      <Star className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600">No favorites yet</p>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                favorites.map((item) => (
                  <PostCard 
                    key={`${item.content_type}-${item.id}`} 
                    post={item} 
                    showFavoritedAt={true}
                    contentType={item.content_type}
                  />
                ))
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default UserProfilePage;

